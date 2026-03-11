import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ cookies, redirect }) => {
    cookies.delete('userId', { path: '/' });
    return redirect('/login', 303);
};
