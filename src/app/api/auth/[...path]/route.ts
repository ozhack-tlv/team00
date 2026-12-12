import { auth } from "@/lib/auth";

// Passes the browser's auth requests on to Neon Auth.
export const { GET, POST, PUT, DELETE, PATCH } = auth.handler();
