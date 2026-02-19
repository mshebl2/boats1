import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://eslamabdaltif:oneone2@cluster0.ge4o8wk.mongodb.net/?appName=Cluster0";

if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

interface MongooseCache {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
}

declare global {
    var mongoose: MongooseCache;
}

let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
    if (cached.conn) {
        if (cached.conn.connection.readyState === 1) {
            return cached.conn;
        }
        // If disconnected or connecting, we might want to wait or re-connect?
        // If disconnected (0), we should try to connect again.
        if (cached.conn.connection.readyState === 0) {
            cached.promise = null; // Reset promise to trigger new connection
        }
        // If connecting (2) or disconnecting (3), we might just return the promise equivalent or wait.
        // But for now, if it's 1 (connected), return. If not 1, relying on the logic below or existing promise might be better.
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: false,
            serverSelectionTimeoutMS: 5000, // Fail faster if can't connect
            socketTimeoutMS: 45000,
        };

        cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
            return mongoose;
        });
    }

    try {
        cached.conn = await cached.promise;
    } catch (e) {
        cached.promise = null;
        throw e;
    }

    return cached.conn;
}

export default connectDB;
