import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

const allowedVehicles = ["Bolero Pickup","Tata Ace","6 Wheeler Truck"];
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const required = ["customer_name","phone","pickup_address","delivery_address","vehicle_type","goods_description","pickup_date","fare_type"];
    for (const k of required) if (!String(body[k] ?? "").trim()) return NextResponse.json({error:`Missing ${k}`},{status:400});
    if (!/^[0-9]{10}$/.test(body.phone)) return NextResponse.json({error:"Phone must be 10 digits"},{status:400});
    if (!allowedVehicles.includes(body.vehicle_type)) return NextResponse.json({error:"Invalid vehicle"},{status:400});
    if (!["per_km","fixed"].includes(body.fare_type)) return NextResponse.json({error:"Invalid fare type"},{status:400});
    const db = supabaseAdmin();
    const reference = `DBL${Date.now().toString().slice(-8)}`;
    const {data,error} = await db.from("bookings").insert({
      reference, customer_name:String(body.customer_name).slice(0,100), phone:body.phone,
      pickup_address:String(body.pickup_address).slice(0,500), delivery_address:String(body.delivery_address).slice(0,500),
      vehicle_type:body.vehicle_type, goods_description:String(body.goods_description).slice(0,500),
      pickup_date:body.pickup_date, fare_type:body.fare_type, status:"pending"
    }).select("reference,status").single();
    if(error) throw error;
    return NextResponse.json({booking:data},{status:201});
  } catch(e) {
    console.error("booking_create_error",e);
    return NextResponse.json({error:"Could not create booking. Please contact DBL."},{status:500});
  }
}