import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(_req: Request, {params}:{params:Promise<{reference:string}>}) {
  try {
    const {reference} = await params;
    if (!/^DBL[A-Za-z0-9-]{4,30}$/.test(reference)) return NextResponse.json({error:"Invalid tracking ID"},{status:400});
    const db=supabaseAdmin();
    const {data,error}=await db.from("bookings").select("reference,status,updated_at").eq("reference",reference).maybeSingle();
    if(error) throw error;
    if(!data) return NextResponse.json({error:"Tracking ID not found"},{status:404});
    const {data:loc}=await db.from("vehicle_locations").select("latitude,longitude,recorded_at").eq("booking_reference",reference).order("recorded_at",{ascending:false}).limit(1).maybeSingle();
    return NextResponse.json({reference:data.reference,status:data.status,last_update:data.updated_at,location:loc});
  } catch(e) {
    console.error("tracking_error",e);
    return NextResponse.json({error:"Tracking service unavailable"},{status:500});
  }
}