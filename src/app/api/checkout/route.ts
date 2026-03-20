import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { createBlindBoxCheckoutSession } from "@/lib/blind-box-service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email: string;
      selectedSkuIds: string[];
    };
    const session = await getAuthSession();

    const result = await createBlindBoxCheckoutSession({
      email: body.email,
      selectedSkuIds: body.selectedSkuIds,
      userId: session?.user?.id
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to create Stripe checkout session."
      },
      { status: 400 }
    );
  }
}
