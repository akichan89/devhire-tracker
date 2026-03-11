import type { APIRoute } from 'astro';
import { db } from '../../db/index';
import { applications } from '../../db/schema';
import { eq, and } from 'drizzle-orm';

export const POST: APIRoute = async ({ request, redirect, cookies }) => {
    const userId = cookies.get('userId')?.value;
    if (!userId) {
        return new Response('Unauthorized', { status: 401 });
    }

    const formData = await request.formData();
    const id = formData.get('id')?.toString();
    const status = formData.get('status')?.toString();

    if (!id || !status) {
        return new Response('ID and status are required', { status: 400 });
    }

    try {
        await db
            .update(applications)
            .set({ status, updatedAt: new Date() })
            .where(and(eq(applications.id, id), eq(applications.userId, userId)));

        return redirect('/', 303);
    } catch (error) {
        console.error('Failed to update application status', error);
        return new Response('Internal Server Error', { status: 500 });
    }
};
