import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Service from '@/models/Service';
import { invalidateCache } from '@/lib/cache';
import mongoose from 'mongoose';

const SERVICE_CACHE_KEY = 'services_all';

export async function GET() {
    try {
        await connectDB();
        const services = await Service.find({}).sort({ order: 1, createdAt: -1 });

        // Transform ObjectId arrays to string arrays for proper frontend handling
        const serializedServices = services.map((service) => {
            const plain = service.toObject();
            return {
                ...plain,
                _id: plain._id.toString(),
                relatedServices: (plain.relatedServices ?? []).map((id: mongoose.Types.ObjectId) => id.toString()),
            };
        });

        return NextResponse.json(serializedServices);
    } catch (error) {
        console.error('Failed to fetch services:', error);
        return NextResponse.json({ error: 'Failed to fetch services' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        await connectDB();
        const body = await request.json();
        console.log('POST request body for new service:', JSON.stringify(body, null, 2));

        // Convert string IDs to ObjectIds for relatedServices
        const relatedServiceIds = (body.relatedServices ?? [])
            .filter((id: string) => mongoose.Types.ObjectId.isValid(id))
            .map((id: string) => new mongoose.Types.ObjectId(id));

        const serviceData = {
            ...body,
            relatedServices: relatedServiceIds,
            // Ensure proper defaults for new services
            sectionOrder: body.sectionOrder ?? ['benefits', 'advantages', 'extra1', 'extra2'],
            isFeatured: body.isFeatured ?? false,
            order: body.order ?? 0,
            extra1Enabled: body.extra1Enabled ?? false,
            extra2Enabled: body.extra2Enabled ?? false,
            benefits: body.benefits ?? [],
            advantages: body.advantages ?? [],
            gallery: body.gallery ?? [],
            features: body.features ?? [],
            featuresAr: body.featuresAr ?? [],
        };

        const service = await Service.create(serviceData);

        console.log('Created service:', JSON.stringify(service, null, 2));

        invalidateCache(SERVICE_CACHE_KEY);
        return NextResponse.json(service, { status: 201 });
    } catch (error) {
        console.error('Failed to create service:', error);
        return NextResponse.json({ error: 'Failed to create service' }, { status: 500 });
    }
}
