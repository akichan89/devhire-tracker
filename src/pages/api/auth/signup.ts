import type { APIRoute } from 'astro';
import { db } from '../../../db/index';
import { users } from '../../../db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export const POST: APIRoute = async ({ request, redirect }) => {
    const formData = await request.formData();
    const email = formData.get('email')?.toString();
    const password = formData.get('password')?.toString();

    if (!email || !password) {
        return new Response('Email and password are required', { status: 400 });
    }

    try {
        // Check if user already exists
        const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
        if (existingUser.length > 0) {
            return new Response('User with this email already exists', { status: 400 });
        }

        // Hash the password securely
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Insert new user
        await db.insert(users).values({
            email,
            passwordHash,
        });

        // Redirect to login on success
        return redirect('/login', 303);
    } catch (error) {
        console.error('Failed to create user', error);
        return new Response('Internal Server Error', { status: 500 });
    }
};
