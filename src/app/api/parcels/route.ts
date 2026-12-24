
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.slice(7);

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data: { user }, error: authError } =
      await supabase.auth.getUser(token);

    if (
      authError ||
      !user ||
      user.id !== "2d7234c7-9aae-48fa-ac9f-b9c435766b0d"
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();

    const required = [
      "customer_name",
      "phone",
      "pickup_address",
      "delivery_address",
      "parcel_description",
      "delivery_charge"
    ];

    for (const key of required) {
      if (body[key] === undefined || String(body[key]).trim() === "") {
        return NextResponse.json(
          { error: `Missing ${key}` },
          { status: 400 }
        );
      }
    }

    if (!/^[0-9]{10}$/.test(String(body.phone))) {
      return NextResponse.json(
        { error: "Invalid phone number" },
        { status: 400 }
      );
    }

    const charge = Number(body.delivery_charge);
    const weight =
      body.weight_kg === "" || body.weight_kg == null
        ? null
        : Number(body.weight_kg);

    if (
      !Number.isFinite(charge) ||
      charge < 0 ||
      (weight !== null && (!Number.isFinite(weight) || weight <= 0))
    ) {
      return NextResponse.json(
        { error: "Invalid charge or weight" },
        { status: 400 }
      );
    }

    const db = supabaseAdmin();

    const trackingNumber =
      `DBL${Date.now()}${Math.floor(Math.random() * 1000)
        .toString()
        .padStart(3, "0")}`;

    const { data, error } = await db
      .from("parcels")
      .insert({
        tracking_number: trackingNumber,
        customer_name: String(body.customer_name).trim().slice(0, 100),
        phone: String(body.phone),
        pickup_address: String(body.pickup_address).trim().slice(0, 500),
        delivery_address: String(body.delivery_address).trim().slice(0, 500),
        parcel_description: String(body.parcel_description).trim().slice(0, 500),
        weight_kg: weight,
        delivery_charge: charge,
        payment_status: "unpaid",
        status: "booked"
      })
      .select("tracking_number, customer_name, phone, pickup_address, delivery_address, parcel_description, weight_kg, delivery_charge, payment_status, status, created_at")
      .single();

    if (error) throw error;

    return NextResponse.json({ parcel: data }, { status: 201 });

  } catch (error) {
    console.error("parcel_create_error", error);

    return NextResponse.json(
      { error: "Could not create parcel. Please try again." },
      { status: 500 }
    );
  }
}

// Public parcel tracking
export async function GET(req: NextRequest) {
  try {
    const trackingNumber = req.nextUrl.searchParams
      .get("tracking")
      ?.trim()
      .toUpperCase();

    if (!trackingNumber) {
      return NextResponse.json(
        { error: "Tracking number required" },
        { status: 400 }
      );
    }

    const db = supabaseAdmin();

    const { data, error } = await db
      .from("parcels")
      .select(
        "tracking_number, pickup_address, delivery_address, parcel_description, weight_kg, delivery_charge, payment_status, status, created_at, delivered_at"
      )
      .eq("tracking_number", trackingNumber)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { error: "Parcel not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ parcel: data });

  } catch (error) {
    console.error("parcel_tracking_error", error);

    return NextResponse.json(
      { error: "Tracking service unavailable" },
      { status: 500 }
    );
  }
}
