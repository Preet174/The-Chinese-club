import { NextResponse } from 'next/server';
import crypto from 'crypto';
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return NextResponse.json({ verified: false, error: 'Razorpay secret not configured' }, { status: 501 });
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
  const expected = crypto.createHmac('sha256', secret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
  return NextResponse.json({ verified: expected === razorpay_signature });
}
