import { NextResponse } from "next/server";
import { getClaudeMode } from "@/lib/claude";
import { getMode } from "@/lib/flashpoint";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    mode: getMode(),
    claudeMode: getClaudeMode(),
    imagesHosted: Boolean(process.env.CONCEPT_IMAGE_BASE_URL?.trim()),
    maxPerSession: Number(process.env.MAX_USDC_PER_SESSION ?? 5),
  });
}
