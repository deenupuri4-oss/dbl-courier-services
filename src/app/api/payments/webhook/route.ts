import { NextRequest,NextResponse } from "next/server";
import crypto from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req:NextRequest) {
  const raw=await req.text();
  const signature=req.headers.get("x-razorpay-signature") || "";
  const secret=process.env.RAZORPAY_WEBHOOK_SECRET;
  if(!secret) return NextResponse.json({error:"Webhook not configured"},{status:503});
  const expected=crypto.createHmac("sha256",secret).update(raw).digest("hex");
  const a=Buffer.from(expected),b=Buffer.from(signature);
  if(a.length!==b.length||!crypto.timingSafeEqual(a,b)) return NextResponse.json({error:"Invalid signature"},{status:400});
  try {
    const event=JSON.parse(raw);
    if(event.event==="payment.captured") {
      const p=event.payload?.payment?.entity;
      if(p?.order_id) {
        const db=supabaseAdmin();
        await db.from("payments").update({provider_payment_id:p.id,status:"paid"}).eq("provider_order_id",p.order_id);
      }
    }
    return NextResponse.json({received:true});
  } catch { return NextResponse.json({error:"Webhook processing failed"},{status:500}); }
}