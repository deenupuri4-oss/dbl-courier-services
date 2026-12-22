import { NextRequest, NextResponse } from "next/server";
import { razorpayClient } from "@/lib/razorpay";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req:NextRequest) {
  try {
    const {reference}=await req.json();
    if(typeof reference!=="string") return NextResponse.json({error:"Booking reference required"},{status:400});
    const db=supabaseAdmin();
    const {data:booking,error}=await db.from("bookings").select("id,reference,quoted_amount,status").eq("reference",reference).single();
    if(error || !booking || !booking.quoted_amount || booking.quoted_amount<=0) return NextResponse.json({error:"Admin must confirm a valid fare before payment"},{status:400});
    if(booking.status==="cancelled") return NextResponse.json({error:"Booking is cancelled"},{status:400});
    const order=await razorpayClient().orders.create({amount:Math.round(booking.quoted_amount*100),currency:"INR",receipt:reference,notes:{booking_reference:reference}});
    await db.from("payments").insert({booking_id:booking.id,provider:"razorpay",provider_order_id:order.id,amount_paise:order.amount,status:"created"});
    return NextResponse.json({order, keyId:process.env.RAZORPAY_KEY_ID});
  } catch(e) {
    console.error("payment_order_error",e);
    return NextResponse.json({error:"Unable to create payment order"},{status:500});
  }
}