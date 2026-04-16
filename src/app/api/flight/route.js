import { NextResponse } from "next/server";

const airlines = {
  AA: "American Airlines",
  UA: "United Airlines",
  DL: "Delta Air Lines",
  SW: "Southwest Airlines",
  BA: "British Airways",
  LH: "Lufthansa",
  AF: "Air France",
  EK: "Emirates",
  QF: "Qantas",
  SQ: "Singapore Airlines",
  JL: "Japan Airlines",
  CX: "Cathay Pacific",
  TK: "Turkish Airlines",
  KL: "KLM Royal Dutch",
  NH: "All Nippon Airways",
};

const airports = [
  { code: "JFK", city: "New York", country: "USA", tz: "America/New_York" },
  { code: "LAX", city: "Los Angeles", country: "USA", tz: "America/Los_Angeles" },
  { code: "ORD", city: "Chicago", country: "USA", tz: "America/Chicago" },
  { code: "LHR", city: "London", country: "UK", tz: "Europe/London" },
  { code: "CDG", city: "Paris", country: "France", tz: "Europe/Paris" },
  { code: "FRA", city: "Frankfurt", country: "Germany", tz: "Europe/Berlin" },
  { code: "DXB", city: "Dubai", country: "UAE", tz: "Asia/Dubai" },
  { code: "NRT", city: "Tokyo", country: "Japan", tz: "Asia/Tokyo" },
  { code: "SYD", city: "Sydney", country: "Australia", tz: "Australia/Sydney" },
  { code: "SIN", city: "Singapore", country: "Singapore", tz: "Asia/Singapore" },
  { code: "HKG", city: "Hong Kong", country: "China", tz: "Asia/Hong_Kong" },
  { code: "IST", city: "Istanbul", country: "Turkey", tz: "Europe/Istanbul" },
  { code: "AMS", city: "Amsterdam", country: "Netherlands", tz: "Europe/Amsterdam" },
  { code: "SFO", city: "San Francisco", country: "USA", tz: "America/Los_Angeles" },
  { code: "MIA", city: "Miami", country: "USA", tz: "America/New_York" },
];

function seededRandom(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const flightNumber = searchParams.get("flightNumber")?.trim().toUpperCase();

  if (!flightNumber) {
    return NextResponse.json(
      { error: "Flight number is required" },
      { status: 400 }
    );
  }

  const match = flightNumber.match(/^([A-Z]{2})(\d{1,4})$/);
  if (!match) {
    return NextResponse.json(
      { error: "Invalid flight number format. Use airline code + number (e.g., AA123, DL789)" },
      { status: 400 }
    );
  }

  const [, airlineCode, flightNum] = match;
  const airlineName = airlines[airlineCode] || `${airlineCode} Airlines`;

  const seed = hashString(flightNumber);
  const rand1 = seededRandom(seed);
  const rand2 = seededRandom(seed + 1);
  const rand3 = seededRandom(seed + 2);
  const rand4 = seededRandom(seed + 3);

  let depIdx = Math.floor(rand1 * airports.length);
  let arrIdx = Math.floor(rand2 * airports.length);
  if (arrIdx === depIdx) arrIdx = (arrIdx + 1) % airports.length;

  const departure = airports[depIdx];
  const arrival = airports[arrIdx];

  const depHour = Math.floor(rand3 * 24);
  const depMin = Math.floor(rand4 * 12) * 5;
  const flightDurationHours = 1 + Math.floor(seededRandom(seed + 4) * 14);
  const flightDurationMin = Math.floor(seededRandom(seed + 5) * 12) * 5;

  const today = new Date();
  const depDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
    depHour,
    depMin
  );
  const arrDate = new Date(
    depDate.getTime() +
      flightDurationHours * 60 * 60 * 1000 +
      flightDurationMin * 60 * 1000
  );

  const formatTime = (date) => {
    return date.toISOString();
  };

  const formatLocal = (date, tz) => {
    return date.toLocaleString("en-US", {
      timeZone: tz,
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const statuses = ["On Time", "On Time", "On Time", "Delayed", "Boarding", "En Route"];
  const status = statuses[Math.floor(seededRandom(seed + 6) * statuses.length)];

  const gate = `${String.fromCharCode(65 + Math.floor(seededRandom(seed + 7) * 8))}${Math.floor(seededRandom(seed + 8) * 40) + 1}`;

  const aircraft = ["Boeing 737-800", "Boeing 777-300ER", "Boeing 787-9", "Airbus A320neo", "Airbus A350-900", "Airbus A380-800"];
  const selectedAircraft = aircraft[Math.floor(seededRandom(seed + 9) * aircraft.length)];

  return NextResponse.json({
    flightNumber,
    airline: airlineName,
    status,
    gate,
    aircraft: selectedAircraft,
    departure: {
      airport: departure.code,
      city: departure.city,
      country: departure.country,
      timezone: departure.tz,
      scheduled: formatTime(depDate),
      localTime: formatLocal(depDate, departure.tz),
    },
    arrival: {
      airport: arrival.code,
      city: arrival.city,
      country: arrival.country,
      timezone: arrival.tz,
      scheduled: formatTime(arrDate),
      localTime: formatLocal(arrDate, arrival.tz),
    },
    duration: `${flightDurationHours}h ${flightDurationMin}m`,
  });
}
