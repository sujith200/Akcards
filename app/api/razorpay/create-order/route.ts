import { NextResponse } from "next/server";
import Razorpay from "razorpay";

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

	if (typeof body !== "object" || body === null) {
		return NextResponse.json(
			{ error: "Request body must contain amount." },
			{ status: 400 },
		);
	}

	const { amount, receipt } = body as {
		amount?: unknown;
		receipt?: unknown;
	};

	if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
		return NextResponse.json(
			{ error: "amount must be a positive number." },
			{ status: 400 },
		);
	}

	if (receipt !== undefined && (typeof receipt !== "string" || receipt.trim().length === 0)) {
		return NextResponse.json(
			{ error: "receipt must be a non-empty string when provided." },
			{ status: 400 },
		);
	}

	const keyId = process.env.RAZORPAY_KEY_ID;
	const keySecret = process.env.RAZORPAY_KEY_SECRET;

	if (!keyId || !keySecret) {
		return NextResponse.json(
			{ error: "Razorpay server configuration is missing." },
			{ status: 500 },
		);
	}

	const amountInPaise = Math.round(amount * 100);
	if (amountInPaise <= 0) {
		return NextResponse.json(
			{ error: "amount is too small to create a Razorpay order." },
			{ status: 400 },
		);
	}

	const orderReceipt = receipt?.trim() || `AK-CARDS-${crypto.randomUUID()}`;

	try {
		const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
		const order = await razorpay.orders.create({
			amount: amountInPaise,
			currency: "INR",
			receipt: orderReceipt,
		});

		return NextResponse.json({
			id: order.id,
			amount: order.amount,
			currency: order.currency,
			keyId,
		});
	} catch {
		return NextResponse.json(
			{ error: "Unable to create Razorpay order." },
			{ status: 500 },
		);
	}
}
