import React from 'react';

type Flight = {
  id: string;
  airline: string;
  flightNumber: string;
  departure: string;
  arrival: string;
  price: number;
};

type Hotel = {
  id: string;
  name: string;
  location: string;
  checkIn: string;
  checkOut: string;
  price: number;
};

export type Itinerary = {
  id: string;
  flights: Flight[];
  hotels: Hotel[];
};

const card: React.CSSProperties = {
  border: '1px solid #eee',
  borderRadius: 8,
  padding: 16,
};

const ItineraryList: React.FC<{ items: Itinerary[] }> = ({ items }) => {
  if (!items.length) {
    return <div>No results yet.</div>;
  }
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {items.map((it) => (
        <div key={it.id} style={card}>
          <h3 style={{ marginTop: 0 }}>Itinerary {it.id}</h3>
          <div>
            <strong>Flights</strong>
            <ul>
              {it.flights.map((f) => (
                <li key={f.id}>{f.airline} {f.flightNumber} — {f.departure} → {f.arrival} (${f.price})</li>
              ))}
            </ul>
          </div>
          <div>
            <strong>Hotels</strong>
            <ul>
              {it.hotels.map((h) => (
                <li key={h.id}>{h.name} — {h.location} ({h.checkIn} → {h.checkOut}) (${h.price})</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ItineraryList;


