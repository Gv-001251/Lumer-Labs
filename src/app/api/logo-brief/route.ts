import { NextResponse } from "next/server";
import { processAndSendLogoBrief, type LogoBriefData } from "@/lib/logo-brief";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    let body: LogoBriefData;
    try {
      body = (await request.json()) as LogoBriefData;
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid submission payload." },
        { status: 400 }
      );
    }

    const result = await processAndSendLogoBrief(body);
    return NextResponse.json(result, {
      status: result.success ? 200 : 400,
    });
  } catch (err: unknown) {
    console.error("Logo brief API error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to submit logo brief.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
