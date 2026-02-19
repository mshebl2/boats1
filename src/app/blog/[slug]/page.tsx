import { Metadata, ResolvingMetadata } from 'next';
import { notFound } from 'next/navigation';
import connectDB from '@/lib/db';
import Blog from '@/models/Blog';
import BlogPostClient from '@/components/blog/BlogPostClient';

interface Props {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

async function getPost(slug: string, showUnpublished = false) {
    await connectDB();

    // Try to find by slug, slugAr, or ID
    const useId = /^[0-9a-fA-F]{24}$/.test(slug);
    const decodedSlug = decodeURIComponent(slug); // Decode URL-encoded Arabic text
    let post = await Blog.findOne(
        useId
            ? { $or: [{ slug }, { slugAr: decodedSlug }, { _id: slug as any }] }
            : { $or: [{ slug }, { slugAr: decodedSlug }] }
    ).lean();

    if (!post) {
        return null;
    }

    // Filter unpublished unless explicitly allowed (unused here but good practice)
    if (!post.published && !showUnpublished) {
        return null;
    }

    return JSON.parse(JSON.stringify(post)); // Serialize for client component
}

async function getRelatedPosts(currentPost: any) {
    await connectDB();

    const related = await Blog.find({
        published: true,
        category: currentPost.category,
        _id: { $ne: currentPost._id }
    })
        .sort({ createdAt: -1 })
        .limit(3)
        .lean();

    return JSON.parse(JSON.stringify(related));
}

// Generate Metadata for SEO
export async function generateMetadata(
    props: Props,
    parent: ResolvingMetadata
): Promise<Metadata> {
    const params = await props.params;
    const post = await getPost(params.slug);

    if (!post) {
        return {
            title: 'Post Not Found | Lunier Marina',
        };
    }

    const previousImages = (await parent).openGraph?.images || [];
    const ogImage = post.featuredImage
        ? post.featuredImage.startsWith('http')
            ? post.featuredImage
            : `${process.env.NEXT_PUBLIC_SITE_URL || ''}/api/images/${post.featuredImage}`
        : previousImages[0];

    return {
        title: `${post.title} | Lunier Marina Blogs`,
        description: post.excerpt,
        openGraph: {
            title: post.title,
            description: post.excerpt,
            url: `${process.env.NEXT_PUBLIC_SITE_URL || ''}/blog/${post.slug}`,
            siteName: 'Lunier Marina',
            images: [ogImage],
            type: 'article',
            publishedTime: post.createdAt,
            authors: [post.author || 'Lunier Marina Team'],
            tags: post.tags,
        },
        twitter: {
            card: 'summary_large_image',
            title: post.title,
            description: post.excerpt,
            images: [ogImage],
        },
    };
}

export default async function BlogPostPage(props: Props) {
    const params = await props.params;
    const post = await getPost(params.slug);

    if (!post) {
        notFound();
    }

    const relatedPosts = await getRelatedPosts(post);

    // JSON-LD Schema
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt,
        image: post.featuredImage
            ? [`${process.env.NEXT_PUBLIC_SITE_URL || ''}/api/images/${post.featuredImage}`]
            : [],
        datePublished: post.createdAt,
        dateModified: post.updatedAt,
        author: [{
            '@type': 'Person',
            name: post.author || 'Lunier Marina Team',
        }],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <BlogPostClient post={post} relatedPosts={relatedPosts} />
        </>
    );
}
