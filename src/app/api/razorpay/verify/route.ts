import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import type { OrderItem } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      demo = false,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      order_number,
      customer_name,
      phone,
      email = "",
      address,
      city,
      state,
      pincode,
      items,
      subtotal,
      shipping,
      total,
    } = body as {
      demo?: boolean;
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      order_number: string;
      customer_name: string;
      phone: string;
      email?: string;
      address: string;
      city: string;
      state: string;
      pincode: string;
      items: OrderItem[];
      subtotal: number;
      shipping: number;
      total: number;
    };

    if (!demo) {
      const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
      if (!keySecret || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return NextResponse.json({ error: "Missing Razorpay payment verification details." }, { status: 400 });
      }
      const expected = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      const expectedBuf = Buffer.from(expected, "utf8");
      const receivedBuf = Buffer.from(razorpay_signature, "utf8");
      if (
        expectedBuf.length !== receivedBuf.length ||
        !crypto.timingSafeEqual(expectedBuf, receivedBuf)
      ) {
        return NextResponse.json({ error: "Invalid payment signature." }, { status: 400 });
      }
    }

    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
      const db = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      );
      const { error } = await db.from("orders").insert({
        order_number,
        customer_name: customer_name.trim(),
        phone: phone.replace(/\D/g, "").slice(-10),
        email: email.trim(),
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        items,
        subtotal,
        shipping,
        total,
        payment_method: "razorpay",
        payment_status: "paid",
        order_status: "confirmed",
        razorpay_order_id: razorpay_order_id ?? (demo ? `demo_${order_number}` : null),
        razorpay_payment_id: razorpay_payment_id ?? (demo ? `pay_demo_${Date.now()}` : null),
      });
      if (error) {
        return NextResponse.json({ error: `Order save failed: ${error.message}` }, { status: 500 });
      }
    }

    return NextResponse.json({
      verified: true,
      orderNumber: order_number,
      paymentId: razorpay_payment_id ?? `pay_demo_${Date.now()}`,
    });
  } catch {
    return NextResponse.json({ error: "Payment verification failed." }, { status: 500 });
  }
}
