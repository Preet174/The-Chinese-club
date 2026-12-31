import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
export async function POST(req: Request) {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return NextResponse.json({ error: 'Razorpay keys not configured. Add NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in env vars.' }, { status: 501 });
  const { amount } = await req.json();
  if (!amount || amount <= 0) return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
  const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const order = await rzp.orders.create({ amount: Math.round(amount * 100), currency: 'INR', receipt: 'tcc_' + Date.now() });
  return NextResponse.json({ id: order.id, amount: order.amount, currency: order.currency });
}
