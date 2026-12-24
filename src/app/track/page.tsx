
"use client";

import { useState } from "react";

export default function TrackParcel() {
  const [tracking, setTracking] = useState("");
  const [parcel, setParcel] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function trackParcel(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setParcel(null);

    try {
      const response = await fetch(
        `/api/parcels?tracking=${encodeURIComponent(tracking.trim())}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Parcel not found");
      }

      setParcel(result.parcel);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Tracking failed"
      );
    }

    setLoading(false);
  }

  const statusLabels: Record<string, string> = {
    booked: "Parcel Booked",
    picked_up: "Picked Up",
    in_transit: "In Transit",
    out_for_delivery: "Out for Delivery",
    delivered: "Delivered",
  };

  const steps = [
    "booked",
    "picked_up",
    "in_transit",
    "out_for_delivery",
    "delivered",
  ];

  return (
    <main style={{
      maxWidth: 650,
      margin: "30px auto",
      padding: 20,
      fontFamily: "Arial, sans-serif"
    }}>
      <h1 style={{ textAlign: "center" }}>
        DBL Courier Services
      </h1>

      <h2 style={{ textAlign: "center" }}>
        Track Your Parcel
      </h2>

      <p style={{ textAlign: "center", color: "#666" }}>
        Enter your unique tracking number
      </p>

      <form onSubmit={trackParcel}>
        <input
          required
          value={tracking}
          onChange={e => setTracking(e.target.value.toUpperCase())}
          placeholder="Example: DBL202612345"
          style={{
            width: "100%",
            padding: 14,
            boxSizing: "border-box",
            border: "1px solid #ccc",
            borderRadius: 8,
            marginBottom: 12
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: 14,
            background: "#15803d",
            color: "white",
            border: 0,
            borderRadius: 8,
            fontSize: 16
          }}
        >
          {loading ? "Searching..." : "Track Parcel"}
        </button>
      </form>

      {error && (
        <p style={{ color: "red", textAlign: "center" }}>
          {error}
        </p>
      )}

      {parcel && (
        <div style={{
          border: "1px solid #ddd",
          borderRadius: 12,
          padding: 18,
          marginTop: 25
        }}>
          <h2>Parcel Details</h2>

          <h3 style={{ color: "#15803d" }}>
            {parcel.tracking_number}
          </h3>

          <p>
            <strong>Status:</strong>{" "}
            {statusLabels[parcel.status] || parcel.status}
          </p>

          <hr />

          <p>
            <strong>Pickup:</strong> {parcel.pickup_address}
          </p>

          <p>
            <strong>Delivery:</strong> {parcel.delivery_address}
          </p>

          <p>
            <strong>Parcel:</strong> {parcel.parcel_description}
          </p>

          <p>
            <strong>Weight:</strong>{" "}
            {parcel.weight_kg ?? "Not entered"} KG
          </p>

          <p>
            <strong>Delivery Charge:</strong>{" "}
            ₹{parcel.delivery_charge}
          </p>

          <p>
            <strong>Payment:</strong>{" "}
            {parcel.payment_status === "paid" ? "Paid" : "Unpaid"}
          </p>

          <hr />

          <h3>Tracking History</h3>

          {steps.map((step, index) => {
            const currentIndex = steps.indexOf(parcel.status);
            const completed = currentIndex >= index;

            return (
              <div
                key={step}
                style={{
                  padding: 10,
                  marginBottom: 6,
                  borderLeft: completed
                    ? "4px solid #15803d"
                    : "4px solid #ccc",
                  background: completed ? "#f0fdf4" : "#f9fafb"
                }}
              >
                {completed ? "✓ " : "○ "}
                {statusLabels[step]}
              </div>
            );
          })}

          {parcel.status === "delivered" && parcel.delivered_at && (
            <p>
              Delivered At:{" "}
              {new Date(parcel.delivered_at).toLocaleString("en-IN")}
            </p>
          )}

          <p style={{ fontSize: 12, color: "#666" }}>
            Booking Date:{" "}
            {new Date(parcel.created_at).toLocaleString("en-IN")}
          </p>
        </div>
      )}
    </main>
  );
}

