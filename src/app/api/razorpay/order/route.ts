import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { OrderItem } from "@/lib/types";

const FREE_SHIPPING_MIN = 499;
const SHIPPING_FEE = 49;

function generateOrderNumber() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `BLK-${num}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      customer_name,
      phone,
      email = "",
      address,
      city,
      state,
      pincode,
      items,
      payment_method = "razorpay",
    } = body as {
      customer_name?: string;
      phone?: string;
      email?: string;
      address?: string;
      city?: string;
      state?: string;
      pincode?: string;
      items?: OrderItem[];
      payment_method?: "razorpay" | "cod";
    };

    if (!customer_name?.trim() || !phone?.trim() || !address?.trim() || !city?.trim() || !state?.trim() || !pincode?.trim()) {
      return NextResponse.json({ error: "Please fill in all required delivery fields." }, { status: 400 });
    }
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\D/g, "").slice(-10))) {
      return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });
    }
    if (!/^\d{6}$/.test(pincode.trim())) {
      return NextResponse.json({ error: "Enter a valid 6-digit PIN code." }, { status: 400 });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
    }

    const subtotal = items.reduce((sum, i) => sum + Number(i.price) * Number(i.qty), 0);
    if (subtotal <= 0) {
      return NextResponse.json({ error: "Invalid order total." }, { status: 400 });
    }

    const shipping = subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
    const total = subtotal + shipping;
    const orderNumber = generateOrderNumber();

    // Cash on Delivery — save directly to Supabase
    if (payment_method === "cod") {
      if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
        const db = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL,
          process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
        );
        const { error } = await db.from("orders").insert({
          order_number: orderNumber,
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
          payment_method: "cod",
          payment_status: "cod",
          order_status: "confirmed",
        });
        if (error) {
          return NextResponse.json({ error: `Could not save order: ${error.message}` }, { status: 500 });
        }
      }
      return NextResponse.json({
        mode: "cod",
        orderNumber,
        subtotal,
        shipping,
        total,
      });
    }

    // Razorpay Online Payment
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    if (!keyId || !keySecret) {
      return NextResponse.json({
        mode: "demo",
        orderNumber,
        subtotal,
        shipping,
        total,
        message: "Razorpay keys not configured in .env.local — using Demo Checkout mode.",
      });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(total * 100), // paise
        currency: "INR",
        receipt: orderNumber,
        notes: {
          customer_name: customer_name.trim(),
          phone: phone.replace(/\D/g, "").slice(-10),
        },
      }),
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok || !rzpData?.id) {
      return NextResponse.json(
        { error: rzpData?.error?.description || "Failed to create Razorpay order. Check your API keys." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      mode: "razorpay",
      keyId,
      razorpayOrderId: rzpData.id,
      amount: rzpData.amount,
      currency: rzpData.currency || "INR",
      orderNumber,
      subtotal,
      shipping,
      total,
    });
  } catch {
    return NextResponse.json({ error: "Unable to process checkout request." }, { status: 500 });
  }
}
