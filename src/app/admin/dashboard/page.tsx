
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

const parcelStatuses = [
  "booked",
  "picked_up",
  "in_transit",
  "out_for_delivery",
  "delivered",
];

export default function AdminDashboard() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState<any[]>([]);
  const [parcels, setParcels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const [parcel, setParcel] = useState({
    customer_name: "",
    phone: "",
    pickup_address: "",
    delivery_address: "",
    parcel_description: "",
    weight_kg: "",
    delivery_charge: "",
  });

  const [savingParcel, setSavingParcel] = useState(false);
  const [parcelMessage, setParcelMessage] = useState("");
  const [receipt, setReceipt] = useState<any>(null);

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

      const { data: parcelData, error: parcelError } = await supabase
        .from("parcels")
        .select("*")
        .order("created_at", { ascending: false });

      if (parcelError) {
        setError(parcelError.message);
      } else {
        setParcels(parcelData || []);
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

  function sendBookingWhatsApp(booking: any) {
    const phone = String(booking.phone || "").replace(/\D/g, "");

    if (!/^[0-9]{10}$/.test(phone)) {
      setMessage("Customer mobile number is invalid.");
      return;
    }

    const reference = booking.reference || booking.id;

    const text = `🚚 DBL Courier Services

Dear ${booking.customer_name || "Customer"},

Your vehicle booking has been CONFIRMED!

Booking Reference: ${reference}
Pickup: ${booking.pickup_address}
Delivery: ${booking.delivery_address}
Vehicle: ${booking.vehicle_type}

Thank you for choosing DBL Courier Services.`;

    const url = `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`;

    window.open(url, "_blank");
  }

  async function updateParcelStatus(
    trackingNumber: string,
    newStatus: string
  ) {
    setUpdatingId(trackingNumber);
    setMessage("");

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error("Please login again.");
      }

      const response = await fetch("/api/parcels/update", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          tracking_number: trackingNumber,
          status: newStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Status update failed.");
      }

      setParcels(old =>
        old.map(p =>
          p.tracking_number === trackingNumber
            ? {
                ...p,
                status: result.parcel.status,
                delivered_at: result.parcel.delivered_at,
              }
            : p
        )
      );

      setMessage("Parcel status updated successfully!");
    } catch (error: any) {
      setMessage(error.message);
    }

    setUpdatingId(null);
  }

  async function createParcel(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingParcel(true);
    setParcelMessage("");
    setReceipt(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error("Please login again.");
      }

      const response = await fetch("/api/parcels", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(parcel),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Parcel booking failed.");
      }

      setReceipt(result.parcel);
      setParcelMessage("Parcel booked successfully!");

      setParcels(old => [result.parcel, ...old]);

      setParcel({
        customer_name: "",
        phone: "",
        pickup_address: "",
        delivery_address: "",
        parcel_description: "",
        weight_kg: "",
        delivery_charge: "",
      });
    } catch (err) {
      setParcelMessage(
        err instanceof Error ? err.message : "Something went wrong."
      );
    }

    setSavingParcel(false);
  }

  return (
    <main style={{ padding: 20, maxWidth: 1000, margin: "auto" }}>
      <h1>DBL Courier Services</h1>
      <h2>Admin Dashboard</h2>
      <p>Logged in: {email}</p>
      <button onClick={logout}>Logout</button>

      <hr />

      <h2>Create New Parcel</h2>

      <form onSubmit={createParcel}>
        <p>Customer Name</p>
        <input
          required
          name="customer_name"
          value={parcel.customer_name}
          onChange={e =>
            setParcel({ ...parcel, customer_name: e.target.value })
          }
          placeholder="Customer name"
          style={{ width: "100%", padding: 12 }}
        />

        <p>Mobile Number</p>
        <input
          required
          name="phone"
          type="tel"
          maxLength={10}
          pattern="[0-9]{10}"
          value={parcel.phone}
          onChange={e =>
            setParcel({ ...parcel, phone: e.target.value })
          }
          placeholder="10 digit mobile number"
          style={{ width: "100%", padding: 12 }}
        />

        <p>Pickup Address</p>
        <input
          required
          name="pickup_address"
          value={parcel.pickup_address}
          onChange={e =>
            setParcel({ ...parcel, pickup_address: e.target.value })
          }
          placeholder="Example: Churu"
          style={{ width: "100%", padding: 12 }}
        />

        <p>Delivery Address</p>
        <input
          required
          name="delivery_address"
          value={parcel.delivery_address}
          onChange={e =>
            setParcel({ ...parcel, delivery_address: e.target.value })
          }
          placeholder="Example: Sardarshahar"
          style={{ width: "100%", padding: 12 }}
        />

        <p>Parcel Description</p>
        <textarea
          required
          name="parcel_description"
          value={parcel.parcel_description}
          onChange={e =>
            setParcel({ ...parcel, parcel_description: e.target.value })
          }
          placeholder="What is inside the parcel?"
          style={{ width: "100%", padding: 12, minHeight: 80 }}
        />

        <p>Weight (KG) - Optional</p>
        <input
          name="weight_kg"
          type="number"
          min="0.01"
          step="0.01"
          value={parcel.weight_kg}
          onChange={e =>
            setParcel({ ...parcel, weight_kg: e.target.value })
          }
          placeholder="Example: 5"
          style={{ width: "100%", padding: 12 }}
        />

        <p>Delivery Charge (₹)</p>
        <input
          required
          name="delivery_charge"
          type="number"
          min="0"
          step="0.01"
          value={parcel.delivery_charge}
          onChange={e =>
            setParcel({ ...parcel, delivery_charge: e.target.value })
          }
          placeholder="Example: 250"
          style={{ width: "100%", padding: 12 }}
        />

        <br /><br />

        <button
          type="submit"
          disabled={savingParcel}
          style={{
            padding: 14,
            width: "100%",
            background: "#15803d",
            color: "white",
            border: 0,
            borderRadius: 8,
          }}
        >
          {savingParcel ? "Creating Parcel..." : "Create Parcel Booking"}
        </button>
      </form>

      {parcelMessage && <p>{parcelMessage}</p>}

      {receipt && (
        <div
          style={{
            border: "2px solid #15803d",
            borderRadius: 10,
            padding: 15,
            marginTop: 20,
          }}
        >
          <h2>DBL Courier - Parcel Receipt</h2>
          <h3>Tracking Number: {receipt.tracking_number}</h3>
          <p>Customer: {receipt.customer_name}</p>
          <p>Phone: {receipt.phone}</p>
          <p>Pickup: {receipt.pickup_address}</p>
          <p>Delivery: {receipt.delivery_address}</p>
          <p>Parcel: {receipt.parcel_description}</p>
          <p>Weight: {receipt.weight_kg ?? "Not entered"} KG</p>
          <p>Delivery Charge: ₹{receipt.delivery_charge}</p>
          <p>Payment Status: Unpaid</p>
          <p>Booking Status: Booked</p>
          <p>
            Tracking Link: https://dbl-courier-servicess.vercel.app/track
          </p>

          <button
            type="button"
            onClick={() => window.print()}
            style={{ padding: 12, marginTop: 10 }}
          >
            Print Receipt
          </button>
        </div>
      )}

      <hr />

      <h2>Parcel Management</h2>
      <h3>Total Parcels: {parcels.length}</h3>

      {parcels.length === 0 ? (
        <p>No parcels found.</p>
      ) : (
        parcels.map(parcel => (
          <div
            key={parcel.id}
            style={{
              border: "1px solid #ccc",
              borderRadius: 10,
              padding: 15,
              marginBottom: 15,
            }}
          >
            <h3>{parcel.customer_name}</h3>
            <p>Tracking: {parcel.tracking_number}</p>
            <p>Phone: {parcel.phone}</p>
            <p>Pickup: {parcel.pickup_address}</p>
            <p>Delivery: {parcel.delivery_address}</p>
            <p>Parcel: {parcel.parcel_description}</p>
            <p>Charge: ₹{parcel.delivery_charge}</p>
            <p>Status: {parcel.status}</p>

            <label>Change Parcel Status: </label>

            <select
              value={parcel.status}
              disabled={updatingId === parcel.tracking_number}
              onChange={e =>
                updateParcelStatus(
                  parcel.tracking_number,
                  e.target.value
                )
              }
              style={{ padding: 10, marginTop: 8 }}
            >
              {parcelStatuses.map(status => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
        ))
      )}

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
                  marginBottom: 15,
                }}
              >
                <h3>{booking.customer_name || "Customer"}</h3>
                <p>Reference: {booking.reference || booking.id}</p>
                <p>Phone: {booking.phone || "-"}</p>
                <p>Pickup: {booking.pickup_address || "-"}</p>
                <p>Delivery: {booking.delivery_address || "-"}</p>
                <p>Vehicle: {booking.vehicle_type || "-"}</p>
                <p>Status: {booking.status || "Pending"}</p>

                <label>Change Booking Status: </label>

                <select
                  value={booking.status || "pending"}
                  disabled={updatingId === booking.id}
                  onChange={e =>
                    updateStatus(booking.id, e.target.value)
                  }
                  style={{ padding: 10, marginTop: 8 }}
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>
                      {status.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>

                {booking.status === "confirmed" && (
                  <button
                    type="button"
                    onClick={() => sendBookingWhatsApp(booking)}
                    style={{
                      display: "block",
                      marginTop: 12,
                      padding: 12,
                      background: "#25D366",
                      color: "white",
                      border: 0,
                      borderRadius: 8,
                      width: "100%",
                      fontWeight: "bold",
                    }}
                  >
                    Send WhatsApp Confirmation
                  </button>
                )}
              </div>
            ))
          )}
        </>
      )}
    </main>
  );
}
