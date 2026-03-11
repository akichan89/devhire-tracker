// src/pages/api/applications.ts
import type { APIRoute } from 'astro';
import { db } from '../../db/index';
import { applications } from '../../db/schema';
import { eq, and } from 'drizzle-orm';
import { logApplication } from '../../trigger/logApplication';

export const POST: APIRoute = async ({ request, redirect, cookies }) => {
    const userId = cookies.get('userId')?.value;
    if (!userId) {
        return new Response('Unauthorized', { status: 401 });
    }

    // Step 1: Read the form data the browser sent
    const formData = await request.formData();
    const id = formData.get('id')?.toString();
    const company = formData.get('company')?.toString();
    const role = formData.get('role')?.toString();
    const status = formData.get('status')?.toString() ?? 'applied';
    const notes = formData.get('notes')?.toString() ?? null;
    const applicationLink = formData.get('applicationLink')?.toString() ?? null;
    const source = formData.get('source')?.toString() ?? null;
    const description = formData.get('description')?.toString() ?? null;

    const action = formData.get('_action')?.toString();

    // =========== HANDLE DELETION ===========
    if (action === 'delete') {
        if (!id) {
            return new Response('Application ID is required for deletion', { status: 400 });
        }

        try {
            await db
                .delete(applications)
                .where(and(eq(applications.id, id), eq(applications.userId, userId)));

            return redirect('/', 303);
        } catch (error) {
            console.error('Failed to delete application', error);
            return new Response('Internal Server Error', { status: 500 });
        }
    }

    // =========== HANDLE CREATE / UPDATE ===========
    // Step 2: Basic validation — don't save empty fields
    if (!company || !role) {
        return new Response('Company and role are required.', { status: 400 });
    }

    // Step 3: Insert or Update into the database
    let newApplication;

    if (id) {
        // Update existing
        const [updated] = await db
            .update(applications)
            .set({ company, role, status, notes, applicationLink, source, description, updatedAt: new Date() })
            .where(and(eq(applications.id, id), eq(applications.userId, userId)))
            .returning();
        newApplication = updated;
    } else {
        // Insert new
        const [inserted] = await db
            .insert(applications)
            .values({ company, role, status, notes, applicationLink, source, description, userId })
            .returning();
        newApplication = inserted;
    }

    if (!newApplication) {
        return new Response('Failed to create application.', { status: 500 });
    }

    // Step 4: Fire the background job — don't await it
    //         Only fire it if the secret key is configured
    if (process.env.TRIGGER_SECRET_KEY) {
        logApplication.trigger({
            company: newApplication.company,
            role: newApplication.role,
            status: newApplication.status,
            userId: userId,
        });
    } else {
        console.warn('TRIGGER_SECRET_KEY not found, skipping background job.');
    }

    // Step 5: Redirect back to the list page
    return redirect('/', 303);
};