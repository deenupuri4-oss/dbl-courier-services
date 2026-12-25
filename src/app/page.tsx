
"use client";

import { useState } from "react";

export default function Home() {
  const [message, setMessage] = useState("");
  const [tracking, setTracking] = useState("");
  const [trackResult, setTrackResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function book(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formElement = e.currentTarget;
    setMessage("Submitting booking...");

    try {
      const form = new FormData(formElement);
      const payload = Object.fromEntries(form.entries());

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Booking failed.");
        return;
      }

      setMessage(
        `Booking request received! Reference: ${data.booking.reference}. Our team will confirm the fare.`
      );

      formElement.reset();

    } catch (error) {
      setMessage("Booking Error: " + String(error));
    }
  }

  async function track() {
    if (!tracking.trim()) {
      setTrackResult("Please enter your tracking number.");
      return;
    }

    setLoading(true);
    setTrackResult("Checking parcel...");

    try {
      const res = await fetch(
        `/api/parcels?tracking=${encodeURIComponent(tracking.trim())}`
      );

      const data = await res.json();

      if (!res.ok) {
        setTrackResult(data.error || "Tracking number not found.");
      } else {
        setTrackResult(
          `Tracking: ${data.parcel.tracking_number}
Status: ${data.parcel.status.replaceAll("_", " ")}
Pickup: ${data.parcel.pickup_address}
Delivery: ${data.parcel.delivery_address}
Parcel: ${data.parcel.parcel_description}
Delivery Charge: ₹${data.parcel.delivery_charge}`
        );
      }

    } catch (error) {
      setTrackResult("Tracking Error: " + String(error));

    } finally {
      setLoading(false);
    }
  }

  const vehicles = [
    {
      name: "Bolero Pickup",
      image:
        "https://img.autocarpro.in/autocarpro/dbfdcfb2-1e8b-4c42-a9e9-649b0854c038.jpg?c=1&h=490&q=75&w=750",
    },
    {
      name: "Tata Ace",
      image:
        "https://www.cmv360.com/_next/image?q=75&url=https%3A%2F%2Fcmv360.s3.ap-southeast-1.amazonaws.com%2Ftata_ace_gold_g_white_side_797ed72d8e.jpg&w=3840",
    },
    {
      name: "6 Wheeler Truck",
      image:
        "https://trucks.tatamotors.com/assets/trucks/files/trucks/2024-02/5_1612g-LPT.jpg",
    },
  ];

  return (
    <main className="wrap">

      <header className="hero">
        <div className="brand">
          DBL <span className="red">COURIER SERVICES</span>
        </div>

        <p>FAST • SAFE • RELIABLE | Pan-India Transport & Logistics</p>
        <p>आपका सामान, हमारी जिम्मेदारी!</p>

        <a className="btn" href="https://wa.me/919636743731">
          WhatsApp: 9636743731
        </a>
      </header>

      <section className="grid">
        {vehicles.map((vehicle) => (
          <article className="card" key={vehicle.name}>
            <img
              src={vehicle.image}
              alt={vehicle.name}
              style={{
                width: "100%",
                height: "180px",
                objectFit: "contain",
                borderRadius: "10px",
                background: "#fff",
              }}
            />

            <h3>{vehicle.name}</h3>

            <p className="muted">
              Booking subject to vehicle availability and admin confirmation.
            </p>
          </article>
        ))}
      </section>

      <section className="card">
        <h2>Book a Transport / गाड़ी बुक करें</h2>

        <form onSubmit={book}>
          <label>Name / नाम</label>
          <input
            className="field"
            name="customer_name"
            placeholder="Enter your name"
            required
          />

          <label>Mobile / मोबाइल</label>
          <input
            className="field"
            name="phone"
            type="tel"
            pattern="[0-9]{10}"
            maxLength={10}
            placeholder="10 digit mobile number"
            required
          />

          <label>Pickup Address</label>
          <input
            className="field"
            name="pickup_address"
            placeholder="Pickup location"
            required
          />

          <label>Delivery Address</label>
          <input
            className="field"
            name="delivery_address"
            placeholder="Delivery location"
            required
          />

          <label>Vehicle / गाड़ी</label>
          <select className="field" name="vehicle_type" required>
            <option value="">Select Vehicle</option>
            <option value="Bolero Pickup">Bolero Pickup</option>
            <option value="Tata Ace">Tata Ace</option>
            <option value="6 Wheeler Truck">6 Wheeler Truck</option>
          </select>

          <label>Goods Details / सामान की जानकारी</label>
          <input
            className="field"
            name="goods_description"
            placeholder="Describe your goods"
            required
          />

          <label>Pickup Date</label>
          <input
            className="field"
            type="date"
            name="pickup_date"
            required
          />

          <label>Fare Preference</label>
          <select className="field" name="fare_type" required>
            <option value="">Select Fare Type</option>
            <option value="per_km">Per Kilometer</option>
            <option value="fixed">Fixed Fare</option>
          </select>

          <button className="btn" type="submit">
            Submit Booking Request
          </button>
        </form>

        <p aria-live="polite">{message}</p>
      </section>

      <section className="card">
        <h2>Track Shipment / पार्सल ट्रैक करें</h2>

        <input
          className="field"
          value={tracking}
          onChange={(e) => setTracking(e.target.value)}
          placeholder="Enter DBL Tracking ID"
        />

        <button
          className="btn"
          onClick={track}
          disabled={loading}
        >
          {loading ? "Checking..." : "Track Parcel"}
        </button>

        <p style={{ whiteSpace: "pre-line" }} aria-live="polite">
          {trackResult}
        </p>

        <p className="muted">
          GPS location is shown only when an assigned driver shares a
          location and the shipment is active.
        </p>
      </section>

      <footer className="card">
        <b>DBL COURIER SERVICES</b>
        <p>Customer Support: 9636743731</p>
        <p className="muted">
          Final quotations, vehicle allocation and delivery updates are
          confirmed by DBL operations.
        </p>
      </footer>

    </main>
  );
}
