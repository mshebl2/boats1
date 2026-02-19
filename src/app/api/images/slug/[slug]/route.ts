import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import mongoose from 'mongoose';
import { GridFSBucket, GridFSFile } from 'mongodb';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

type StoredGridFile = GridFSFile & {
    contentType?: string;
    metadata?: {
        contentType?: string;
        slug?: string;
        [key: string]: unknown;
    };
};

export async function GET(request: Request, props: { params: Promise<{ slug: string }> }) {
    const params = await props.params;
    const slug = params.slug?.toLowerCase();

    // Extract query parameters for cache busting (v parameter is ignored but helps with cache invalidation)

    if (!slug) {
        return NextResponse.json({ error: 'Slug is required' }, { status: 400 });
    }

    try {
        await connectDB();
        const db = mongoose.connection.db;
        if (!db) {
            throw new Error('Database connection is not initialized.');
        }
        const bucket = new GridFSBucket(db, { bucketName: 'images' });
        const filesCollection = db.collection<StoredGridFile>('images.files');

        const [file] = await filesCollection
            .find({ 'metadata.slug': slug })
            .sort({ uploadDate: -1 })
            .limit(1)
            .toArray();

        if (!file) {
            return NextResponse.json({ error: 'Image not found' }, { status: 404 });
        }

        const stream = bucket.openDownloadStream(file._id);

        // Add cache busting based on upload date
        const uploadDate = file.uploadDate ? new Date(file.uploadDate).getTime() : Date.now();
        const etag = `"${uploadDate}"`;
        const lastModified = file.uploadDate ? new Date(file.uploadDate).toUTCString() : new Date().toUTCString();

        // Check if client has the latest version
        const ifNoneMatch = request.headers.get('if-none-match');
        const ifModifiedSince = request.headers.get('if-modified-since');

        if (ifNoneMatch === etag || ifModifiedSince === lastModified) {
            return new Response(null, {
                status: 304,
                headers: {
                    'ETag': etag,
                    'Last-Modified': lastModified,
                    'Cache-Control': 'public, max-age=0, must-revalidate',
                },
            });
        }

        // Get content type from metadata (where it's stored during upload) or fallback to file.contentType
        const contentType = file.metadata?.contentType || file.contentType || 'application/octet-stream';

        // @ts-expect-error Node stream is compatible with the Response body but lacks types
        return new Response(stream, {
            headers: {
                'Content-Type': contentType,
                'Cache-Control': 'public, max-age=0, must-revalidate, no-cache',
                'ETag': etag,
                'Last-Modified': lastModified,
                'Pragma': 'no-cache',
            },
        });
    } catch (error) {
        console.error(`Error serving slug image (${slug}):`, error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

