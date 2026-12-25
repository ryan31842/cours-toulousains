import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

/** État de connexion du visiteur, lu par l'en-tête et les pages statiques. */
export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json(
    {
      user: user ? { firstName: user.firstName, role: user.role, unreadCount: user.unreadCount } : null,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
