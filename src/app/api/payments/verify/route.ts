import { NextRequest,NextResponse } from "next/server";
import crypto from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req:NextRequest) {
  try {
    const {razorpay_order_id,razorpay_payment_id,razorpay_signature}=await req.json();
    if(!razorpay_order_id||!razorpay_payment_id||!razorpay_signature) return NextResponse.json({error:"Missing payment fields"},{status:400});
    const secret=process.env.RAZORPAY_KEY_SECRET;
    if(!secret) throw new Error("Payment secret missing");
    const expected=crypto.createHmac("sha256",secret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
    const a=Buffer.from(expected),b=Buffer.from(String(razorpay_signature));
    if(a.length!==b.length||!crypto.timingSafeEqual(a,b)) return NextResponse.json({error:"Payment signature invalid"},{status:400});
    const db=supabaseAdmin();
    const {error}=await db.from("payments").update({provider_payment_id:razorpay_payment_id,status:"paid"}).eq("provider_order_id",razorpay_order_id);
    if(error) throw error;
    return NextResponse.json({verified:true});
  } catch(e) {
    console.error("payment_verify_error",e);
    return NextResponse.json({error:"Payment verification failed"},{status:500});
  }
}