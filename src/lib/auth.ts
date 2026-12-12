import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";

// Neon Auth (Managed Better Auth). The secrets come from .env.local / Vercel,
// and are read only on the server.
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
});

export type Teacher = { id: string; name: string; email: string };

// The logged-in teacher, or null if nobody is logged in.
// Reads cookies, so call it only from request-time code
// (a component inside <Suspense>, or a Server Action).
export async function getTeacher(): Promise<Teacher | null> {
  try {
    const { data } = await auth.getSession();
    if (!data?.user) return null;
    return { id: data.user.id, name: data.user.name, email: data.user.email };
  } catch {
    return null;
  }
}
