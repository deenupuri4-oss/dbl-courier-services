 "use client";
import { useState } from "react";

export default function Home() {
  const [message,setMessage] = useState("");
  const [tracking,setTracking] = useState("");
  const [trackResult,setTrackResult] = useState("");
  async function book(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMessage("Submitting booking...");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());
    const res = await fetch("/api/bookings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const data = await res.json();
    if(!res.ok){setMessage(data.error || "Booking failed");return;}
    setMessage(`Booking request received. Reference: ${data.booking.reference}. Our team will confirm the fare.`);
    (e.currentTarget as HTMLFormElement).reset();
  }
  async function track() {
    setTrackResult("Checking...");
    const res = await fetch(`/api/tracking/${encodeURIComponent(tracking)}`);
    const data = await res.json();
    setTrackResult(res.ok ? `Status: ${data.status}. ${data.last_update || ""}` : (data.error || "Tracking ID not found"));
  }
  return <main className="wrap">
    <header className="hero">
      <div className="brand">DBL <span className="red">COURIER SERVICES</span></div>
      <p>FAST • SAFE • RELIABLE | Pan-India Transport & Logistics</p>
      <p>आपका सामान, हमारी जिम्मेदारी!</p>
      <a className="btn" href="https://wa.me/919636743731">WhatsApp: 9636743731</a>
    </header>
    
<section className="grid">
  {[
    {
      name: "Bolero Pickup",
      image: "https://img.autocarpro.in/autocarpro/dbfdcfb2-1e8b-4c42-a9e9-649b0854c038.jpg?c=1&h=490&q=75&w=750"
    },
    {
      name: "Tata Ace",
      image: "https://www.cmv360.com/_next/image?q=75&url=https%3A%2F%2Fcmv360.s3.ap-southeast-1.amazonaws.com%2Ftata_ace_gold_g_white_side_797ed72d8e.jpg&w=3840"
    },
    {
      name: "6 Wheeler Truck",
      image: "https://trucks.tatamotors.com/assets/trucks/files/trucks/2024-02/5_1612g-LPT.jpg"
    }
  ].map(v => (
    <article className="card" key={v.name}>
      <img
        src={v.image}
        alt={v.name}
        style={{
          width: "100%",
          height: "180px",
          objectFit: "contain",
          borderRadius: "10px",
          background: "#fff"
        }}
      />
      <h3>{v.name}</h3>
      <p className="muted">
        Booking subject to vehicle availability and admin confirmation.
      </p>
    </article>
  ))}
</section>

      {["Bolero Pickup","Tata Ace","6 Wheeler Truck"].map(v=><article className="card" key={v}><h3>🚚 {v}</h3><p className="muted">Booking subject to vehicle availability and admin confirmation.</p></article>)}
    </section>
    <section className="card">
      <h2>Book a Transport / गाड़ी बुक करें</h2>
      <form onSubmit={book}>
        <label>Name / नाम<input className="field" name="customer_name" required maxLength={100}/></label>
        <label>Mobile / मोबाइल<input className="field" name="phone" required pattern="[0-9]{10}" inputMode="numeric"/></label>
        <label>Pickup address<input className="field" name="pickup_address" required maxLength={500}/></label>
        <label>Delivery address<input className="field" name="delivery_address" required maxLength={500}/></label>
        <label>Vehicle<select className="field" name="vehicle_type"><option>Bolero Pickup</option><option>Tata Ace</option><option>6 Wheeler Truck</option></select></label>
        <label>Goods details<input className="field" name="goods_description" required maxLength={500}/></label>
        <label>Pickup date<input className="field" name="pickup_date" type="date" required/></label>
        <label>Fare preference<select className="field" name="fare_type"><option value="per_km">Per KM – quote required</option><option value="fixed">Fixed fare – quote required</option></select></label>
        <button className="btn">Submit Booking Request</button>
      </form><p aria-live="polite">{message}</p>
    </section>
    <section className="card">
      <h2>Track Shipment / पार्सल ट्रैक करें</h2>
      <input className="field" value={tracking} onChange={e=>setTracking(e.target.value)} placeholder="Enter DBL tracking ID"/>
      <button className="btn" onClick={track}>Track</button><p aria-live="polite">{trackResult}</p>
      <p className="muted">GPS location is shown only when an assigned driver shares a location and the shipment is active.</p>
    </section>
    <footer className="card"><b>DBL COURIER SERVICES</b><p>Customer support: 9636743731</p><p className="muted">Final quotations, vehicle allocation and delivery updates are confirmed by DBL operations.</p></footer>
  </main>;
}
