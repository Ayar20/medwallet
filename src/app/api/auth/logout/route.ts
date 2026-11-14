import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete("medwallet_role");
  cookieStore.delete("medwallet_session");

  return NextResponse.json({
    success: true,
    redirect: "/login",
  });
}
