import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

interface PaymentVerificationBody {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

function isPaymentVerificationBody(
  value: unknown,
): value is PaymentVerificationBody {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const body = value as Record<string, unknown>;

  return (
    typeof body.razorpay_order_id === "string" &&
    body.razorpay_order_id.trim().length > 0 &&
    typeof body.razorpay_payment_id === "string" &&
    body.razorpay_payment_id.trim().length > 0 &&
    typeof body.razorpay_signature === "string" &&
    body.razorpay_signature.trim().length > 0
  );
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  if (!isPaymentVerificationBody(body)) {
    return NextResponse.json(
      { error: "Required payment fields are missing or invalid." },
      { status: 400 },
    );
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;

  if (!secret) {
    return NextResponse.json(
      { error: "Razorpay server configuration is missing." },
      { status: 500 },
    );
  }

  const message = `${body.razorpay_order_id}|${body.razorpay_payment_id}`;

  const expectedSignature = createHmac("sha256", secret)
    .update(message)
    .digest("hex");

  const expectedBuffer = Buffer.from(expectedSignature, "utf8");
  const receivedBuffer = Buffer.from(body.razorpay_signature, "utf8");

  const signatureMatches =
    expectedBuffer.length === receivedBuffer.length &&
    timingSafeEqual(expectedBuffer, receivedBuffer);

  if (!signatureMatches) {
    return NextResponse.json(
      {
        error: "Payment verification failed.",
        verified: false,
      },
      { status: 400 },
    );
  }

  return NextResponse.json({
    verified: true,
    razorpay_order_id: body.razorpay_order_id,
    razorpay_payment_id: body.razorpay_payment_id,
  });
}