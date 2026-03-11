import type { APIRoute } from 'astro';
import { db } from '../../../db/index';
import { users } from '../../../db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export const POST: APIRoute = async ({ request, redirect, cookies }) => {
    const formData = await request.formData();
    const email = formData.get('email')?.toString();
    const password = formData.get('password')?.toString();

    if (!email || !password) {
        return new Response('Email and password are required', { status: 400 });
    }

    try {
        const existingUsers = await db.select().from(users).where(eq(users.email, email)).limit(1);
        const user = existingUsers[0];

        if (!user) {
            return new Response('Invalid credentials', { status: 401 });
        }

        const isValidPassword = await bcrypt.compare(password, user.passwordHash);

        if (!isValidPassword) {
            return new Response('Invalid credentials', { status: 401 });
        }

        cookies.set('userId', user.id, {
            path: '/',
            httpOnly: true,
            secure: import.meta.env.PROD,
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7 // 1 week
        });

        return redirect('/', 303);
    } catch (error) {
        console.error('Login error', error);
        return new Response('Internal Server Error', { status: 500 });
    }
};
