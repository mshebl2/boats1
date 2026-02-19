import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Service, { IService } from '@/models/Service';
import { invalidateCache } from '@/lib/cache';
import mongoose from 'mongoose';

const SERVICE_CACHE_KEY = 'services_all';

type ServiceUpdatePayload = Partial<
    Pick<
        IService,
        | 'title'
        | 'titleAr'
        | 'description'
        | 'descriptionAr'
        | 'detailedDescription'
        | 'detailedDescriptionAr'
        | 'heroBadge'
        | 'heroBadgeAr'
        | 'heroTitle'
        | 'heroTitleAr'
        | 'heroBadge'
        | 'heroBadgeAr'
        | 'heroTitle'
        | 'heroTitleAr'
        | 'extra1Enabled'
        | 'extra1Title'
        | 'extra1TitleAr'
        | 'extra1Description'
        | 'extra1DescriptionAr'
        | 'extra2Enabled'
        | 'extra2Title'
        | 'extra2TitleAr'
        | 'extra2Description'
        | 'extra2DescriptionAr'
        | 'image'
        | 'gallery'
        | 'features'
        | 'featuresAr'
        | 'benefits'
        | 'advantages'
        | 'benefitsTitle'
        | 'benefitsTitleAr'
        | 'advantagesTitle'
        | 'advantagesTitleAr'
        | 'price'
        | 'priceAr'
        | 'sectionOrder'
        | 'order'
    >
> & {
    relatedServices?: string[];
};

export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        await connectDB();
        const body = (await request.json()) as ServiceUpdatePayload;

        // Convert string IDs to ObjectIds for relatedServices
        const relatedServiceIds = (body.relatedServices ?? [])
            .filter(id => mongoose.Types.ObjectId.isValid(id))
            .map(id => new mongoose.Types.ObjectId(id));

        console.log(`[admin/services/${params.id}] Updating with ${relatedServiceIds.length} related services:`, relatedServiceIds.map(id => id.toString()));

        const updatedService = await Service.findByIdAndUpdate(
            params.id,
            {
                title: body.title,
                titleAr: body.titleAr,
                description: body.description,
                descriptionAr: body.descriptionAr,
                detailedDescription: body.detailedDescription,
                detailedDescriptionAr: body.detailedDescriptionAr,
                heroBadge: body.heroBadge,
                heroBadgeAr: body.heroBadgeAr,
                heroTitle: body.heroTitle,
                heroTitleAr: body.heroTitleAr,
                extra1Enabled: body.extra1Enabled,
                extra1Title: body.extra1Title,
                extra1TitleAr: body.extra1TitleAr,
                extra1Description: body.extra1Description,
                extra1DescriptionAr: body.extra1DescriptionAr,
                extra2Enabled: body.extra2Enabled,
                extra2Title: body.extra2Title,
                extra2TitleAr: body.extra2TitleAr,
                extra2Description: body.extra2Description,
                extra2DescriptionAr: body.extra2DescriptionAr,
                image: body.image,
                gallery: body.gallery ?? [],
                features: body.features ?? [],
                featuresAr: body.featuresAr ?? [],
                benefits: body.benefits ?? [],
                advantages: body.advantages ?? [],
                benefitsTitle: body.benefitsTitle,
                benefitsTitleAr: body.benefitsTitleAr,
                advantagesTitle: body.advantagesTitle,
                advantagesTitleAr: body.advantagesTitleAr,
                sectionOrder: body.sectionOrder ?? ['benefits', 'advantages', 'extra1', 'extra2'],
                order: body.order,
                relatedServices: relatedServiceIds,
                price: body.price,
                priceAr: body.priceAr,
                updatedAt: new Date(),
            },
            { new: true, runValidators: false }
        );

        if (!updatedService) {
            return NextResponse.json({ error: 'Service not found' }, { status: 404 });
        }

        invalidateCache(SERVICE_CACHE_KEY);
        return NextResponse.json(updatedService);
    } catch (error) {
        console.error('Failed to update service:', error);
        return NextResponse.json(
            {
                error: 'Failed to update service',
                details: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 }
        );
    }
}

export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        await connectDB();
        const service = await Service.findByIdAndDelete(params.id);
        if (!service) {
            return NextResponse.json({ error: 'Service not found' }, { status: 404 });
        }
        invalidateCache(SERVICE_CACHE_KEY);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to delete service:', error);
        return NextResponse.json({ error: 'Failed to delete service' }, { status: 500 });
    }
}
