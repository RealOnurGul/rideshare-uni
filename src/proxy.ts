import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { DEMO_READ_ONLY_MESSAGE, isDemoId } from "@/lib/demo";

/** Demo visitors all share one made-up account, so they can look but not change anything. */
export async function proxy(request: NextRequest) {
  if (request.method === "GET" || request.method === "HEAD") return NextResponse.next();

  const token = await getToken({ req: request });
  if (isDemoId(token?.sub)) {
    return NextResponse.json({ error: DEMO_READ_ONLY_MESSAGE }, { status: 403 });
  }
  return NextResponse.next();
}

// Everything except signing in and out.
export const config = { matcher: "/api/((?!auth/).*)" };
