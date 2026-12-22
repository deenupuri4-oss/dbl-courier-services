import { NextRequest,NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

// TODO production: require authenticated driver session + verify driver is assigned to this booking.
// Do not expose this endpoint publicly before adding that authorization.
export async function POST(req:NextRequest) {
  if(process.env.NODE_ENV==="production" && !req.headers.get("authorization")) return NextResponse.json({error:"Driver authentication required"},{status:401});
  try {
    const {reference,latitude,longitude}=await req.json();
    if(typeof reference!=="string" || !Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180)
      return NextResponse.json({error:"Invalid location payload"},{status:400});
    const db=supabaseAdmin();
    const {data:booking,error}=await db.from("bookings").select("id").eq("reference",reference).single();
    if(error||!booking) return NextResponse.json({error:"Booking not found"},{status:404});
    const {error:insertError}=await db.from("vehicle_locations").insert({booking_id:booking.id,booking_reference:reference,latitude,longitude});
    if(insertError) throw insertError;
    return NextResponse.json({saved:true});
  } catch(e) {
    console.error("location_update_error",e);
    return NextResponse.json({error:"Could not save location"},{status:500});
  }
}