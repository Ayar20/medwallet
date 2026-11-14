import { NextResponse } from "next/server";
import { memoryStore } from "@/lib/db/mock-data";

export async function GET() {
  return NextResponse.json({
    success: true,
    tariffs: memoryStore.tariffs,
  });
}
