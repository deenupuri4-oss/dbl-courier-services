
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function AdminDashboard() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/admin/login");
        return;
      }

      setEmail(user.email || "");

      const { data, error: bookingError } = await supabase
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false });

      if (bookingError) {
        setError(bookingError.message);
      } else {
        setBookings(data || []);
      }

      setLoading(false);
    }

    loadDashboard();
  }, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  return (
    <main style={{ padding: 20, maxWidth: 1000, margin: "auto" }}>
      <h1>DBL Courier Services</h1>
      <h2>Admin Dashboard</h2>
      <p>Logged in: {email}</p>

      <button onClick={logout}>Logout</button>

      <hr />

      <h2>Booking Management</h2>

      {loading && <p>Loading bookings...</p>}
      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      {!loading && !error && (
        <>
          <h3>Total Bookings: {bookings.length}</h3>

          {bookings.length === 0 ? (
            <p>No bookings found.</p>
          ) : (
            bookings.map((booking) => (
              <div
                key={booking.id}
                style={{
                  border: "1px solid #ccc",
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 12
                }}
              >
                <h3>{booking.customer_name || "Customer"}</h3>
                <p>Reference: {booking.reference || booking.id}</p>
                <p>Phone: {booking.phone || "-"}</p>
                <p>Pickup: {booking.pickup_address || "-"}</p>
                <p>Delivery: {booking.delivery_address || "-"}</p>
                <p>Vehicle: {booking.vehicle_type || "-"}</p>
                <p>Status: {booking.status || "Pending"}</p>
              </div>
            ))
          )}
        </>
      )}
    </main>
  );
}
