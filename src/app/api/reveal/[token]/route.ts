import { NextResponse } from "next/server";
import { getRevealDataByToken } from "@/lib/blind-box-service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const payload = await getRevealDataByToken(token);

  if (!payload) {
    return NextResponse.json({ error: "Reveal token not found." }, { status: 404 });
  }

  return NextResponse.json(payload);
}
