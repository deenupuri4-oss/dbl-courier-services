
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { createClient } from "@supabase/supabase-js";

const ADMIN_ID = "2d7234c7-9aae-48fa-ac9f-b9c435766b0d";

const allowedStatuses = [
  "booked",
  "picked_up",
  "in_transit",
  "out_for_delivery",
  "delivered",
];

export async function PATCH(req: NextRequest) {
  try {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data: userData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || userData.user?.id !== ADMIN_ID) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const tracking = String(body.tracking_number || "").trim();
    const status = String(body.status || "").trim();

    if (!tracking || !allowedStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid details" }, { status: 400 });
    }

    const db = supabaseAdmin();

    const { data, error } = await db
      .from("parcels")
      .update({
        status,
        delivered_at: status === "delivered" ? new Date().toISOString() : null,
      })
      .eq("tracking_number", tracking)
      .select("tracking_number,status,delivered_at")
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, parcel: data });
  } catch (error) {
    console.error("parcel_update_error", error);
    return NextResponse.json(
      { error: "Could not update parcel status" },
      { status: 500 }
    );
  }
}

