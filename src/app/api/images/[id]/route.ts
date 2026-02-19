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
        [key: string]: unknown;
    };
};

export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
    try {
        await connectDB();
        const db = mongoose.connection.db;
        if (!db) {
            throw new Error('Database connection is not initialized.');
        }
        const bucket = new GridFSBucket(db, { bucketName: 'images' });

        const _id = new mongoose.Types.ObjectId(params.id);

        const files = (await bucket.find({ _id }).toArray()) as StoredGridFile[];
        if (!files || files.length === 0) {
            return NextResponse.json({ error: 'File not found' }, { status: 404 });
        }

        const file = files[0];
        const stream = bucket.openDownloadStream(_id);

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
        console.error('Error serving image:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
