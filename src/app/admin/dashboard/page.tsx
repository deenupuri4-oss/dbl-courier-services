
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const statuses = [
  "pending",
  "confirmed",
  "in_transit",
  "delivered",
  "cancelled",
];

function statusLabel(status: string) {
  return status.replace("_", " ").replace(/\b\w/g, c => c.toUpperCase());
}

export default function AdminDashboard() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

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

  async function updateStatus(id: string, newStatus: string) {
    setUpdatingId(id);
    setMessage("");

    const { data, error } = await supabase
      .from("bookings")
      .update({ status: newStatus })
      .eq("id", id)
      .select("id,status")
      .single();

    if (error) {
      setMessage("Status update failed: " + error.message);
    } else {
      setBookings(old =>
        old.map(b => b.id === id ? { ...b, status: data.status } : b)
      );
      setMessage("Booking status updated successfully!");
    }

    setUpdatingId(null);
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
      {message && <p>{message}</p>}

      {!loading && !error && (
        <>
          <h3>Total Bookings: {bookings.length}</h3>

          {bookings.length === 0 ? (
            <p>No bookings found.</p>
          ) : (
            bookings.map(booking => (
              <div
                key={booking.id}
                style={{
                  border: "1px solid #ccc",
                  borderRadius: 10,
                  padding: 15,
                  marginBottom: 15
                }}
              >
                <h3>{booking.customer_name || "Customer"}</h3>
                <p>Reference: {booking.reference || booking.id}</p>
                <p>Phone: {booking.phone || "-"}</p>
                <p>Pickup: {booking.pickup_address || "-"}</p>
                <p>Delivery: {booking.delivery_address || "-"}</p>
                <p>Vehicle: {booking.vehicle_type || "-"}</p>

                <p>
                  Current Status: <strong>{statusLabel(booking.status || "pending")}</strong>
                </p>

                <label>Change Booking Status: </label>
                <select
                  value={booking.status || "pending"}
                  disabled={updatingId === booking.id}
                  onChange={e => updateStatus(booking.id, e.target.value)}
                  style={{ padding: 10, marginTop: 8 }}
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>
                      {statusLabel(status)}
                    </option>
                  ))}
                </select>

                {updatingId === booking.id && <p>Updating...</p>}
              </div>
            ))
          )}
        </>
      )}
    </main>
  );
}
