import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Chequeo optimista: la verificación real de la firma se hace en el layout de /admin.
export function proxy(req: NextRequest) {
  if (!req.cookies.get("rs_session")) return NextResponse.redirect(new URL("/login", req.url));
  return NextResponse.next();
}
export const config = { matcher: "/admin/:path*" };
