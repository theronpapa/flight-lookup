"use client";

import { useState } from "react";
import styles from "./page.module.css";

const exampleFlights = ["AA123", "DL789", "BA456", "EK201", "SQ321", "LH490"];

function getStatusClass(status) {
  switch (status) {
    case "On Time":
      return styles.statusOnTime;
    case "Delayed":
      return styles.statusDelayed;
    case "Boarding":
      return styles.statusBoarding;
    case "En Route":
      return styles.statusEnRoute;
    default:
      return styles.statusOnTime;
  }
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(e, flightNum) {
    if (e) e.preventDefault();
    const searchTerm = (flightNum || query).trim().toUpperCase();
    if (!searchTerm) return;

    setLoading(true);
    setError("");
    setFlight(null);

    try {
      const res = await fetch(`/api/flight?flightNumber=${encodeURIComponent(searchTerm)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Flight not found");
      } else {
        setFlight(data);
      }
    } catch {
      setError("Failed to fetch flight data. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <span className={styles.logoIcon} role="img" aria-label="airplane">
          &#9992;
        </span>
        <h1 className={styles.title}>Flight Tracker</h1>
        <p className={styles.subtitle}>
          Search any flight for real-time status and route details
        </p>
      </header>

      {/* Search */}
      <section className={styles.searchSection}>
        <form className={styles.searchForm} onSubmit={handleSearch}>
          <div className={styles.searchInputWrapper}>
            <span className={styles.searchIcon}>&#128269;</span>
            <input
              className={styles.searchInput}
              type="text"
              placeholder="Enter flight number..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>
          <button
            className={styles.searchButton}
            type="submit"
            disabled={loading || !query.trim()}
          >
            {loading ? "Searching..." : "Track Flight"}
          </button>
        </form>
        <p className={styles.searchHint}>
          Format: airline code + number, e.g.{" "}
          <span className={styles.searchHintCode}>AA123</span>,{" "}
          <span className={styles.searchHintCode}>DL789</span>
        </p>
      </section>

      {/* Loading */}
      {loading && (
        <div className={styles.loadingWrapper}>
          <div className={styles.spinner}></div>
          <span className={styles.loadingText}>Looking up flight details...</span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className={styles.errorCard}>
          <p className={styles.errorText}>{error}</p>
        </div>
      )}

      {/* Flight Result */}
      {flight && !loading && (
        <div className={styles.flightCard} key={flight.flightNumber}>
          {/* Card Header */}
          <div className={styles.cardHeader}>
            <div className={styles.airlineInfo}>
              <span className={styles.flightNumber}>{flight.flightNumber}</span>
              <span className={styles.airlineName}>{flight.airline}</span>
            </div>
            <span className={`${styles.statusBadge} ${getStatusClass(flight.status)}`}>
              {flight.status}
            </span>
          </div>

          {/* Route */}
          <div className={styles.routeSection}>
            <div className={styles.route}>
              <div className={`${styles.locationBlock} ${styles.locationBlockLeft}`}>
                <div className={styles.airportCode}>{flight.departure.airport}</div>
                <div className={styles.cityName}>{flight.departure.city}</div>
                <div className={styles.countryName}>{flight.departure.country}</div>
              </div>

              <div className={styles.flightPath}>
                <div className={styles.pathLine}>
                  <div className={styles.pathDot} style={{ left: -4, top: '50%', transform: 'translateY(-50%)' }}></div>
                  <div className={styles.pathLineFill}></div>
                  <span className={styles.pathPlane}>&#9992;&#65039;</span>
                  <div className={styles.pathDot} style={{ right: -4, left: 'auto', top: '50%', transform: 'translateY(-50%)' }}></div>
                </div>
                <span className={styles.duration}>{flight.duration}</span>
              </div>

              <div className={`${styles.locationBlock} ${styles.locationBlockRight}`}>
                <div className={styles.airportCode}>{flight.arrival.airport}</div>
                <div className={styles.cityName}>{flight.arrival.city}</div>
                <div className={styles.countryName}>{flight.arrival.country}</div>
              </div>
            </div>
          </div>

          {/* Time Details */}
          <div className={styles.timeDetails}>
            <div className={styles.timeBlock}>
              <div className={styles.timeLabel}>Departure</div>
              <div className={styles.timeValue}>{flight.departure.localTime}</div>
              <div className={styles.timezone}>{flight.departure.timezone}</div>
            </div>
            <div className={styles.timeBlock}>
              <div className={styles.timeLabel}>Arrival</div>
              <div className={styles.timeValue}>{flight.arrival.localTime}</div>
              <div className={styles.timezone}>{flight.arrival.timezone}</div>
            </div>
          </div>

          {/* Meta */}
          <div className={styles.metaRow}>
            <div className={styles.metaItem}>
              <div className={styles.metaLabel}>Gate</div>
              <div className={styles.metaValue}>{flight.gate}</div>
            </div>
            <div className={styles.metaItem}>
              <div className={styles.metaLabel}>Aircraft</div>
              <div className={styles.metaValue}>{flight.aircraft}</div>
            </div>
          </div>
        </div>
      )}

      {/* Example Flights */}
      {!flight && !loading && !error && (
        <div className={styles.examplesSection}>
          <p className={styles.examplesTitle}>Try a sample flight</p>
          <div className={styles.examplesGrid}>
            {exampleFlights.map((f) => (
              <button
                key={f}
                className={styles.exampleChip}
                onClick={() => {
                  setQuery(f);
                  handleSearch(null, f);
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
