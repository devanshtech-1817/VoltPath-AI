import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

L.Marker.prototype.options.icon = L.icon({ iconUrl, shadowUrl });

const makeIcon = (color, emoji) =>
  L.divIcon({
    className: "",
    html: `<div style="background:${color};width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;border:2px solid rgba(255,255,255,0.25);box-shadow:0 0 10px ${color}88;">${emoji}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });

const STATIONS = [
  { id: 1, lat: 28.6139, lng: 77.209,  name: "Connaught Place Hub",   status: "available" },
  { id: 2, lat: 28.6304, lng: 77.2177, name: "Karol Bagh Station",    status: "busy"      },
  { id: 3, lat: 28.5921, lng: 77.229,  name: "Lajpat Nagar Charger",  status: "available" },
  { id: 4, lat: 28.6562, lng: 77.241,  name: "Rohini EV Point",       status: "busy"      },
  { id: 5, lat: 28.57,   lng: 77.32,   name: "Noida Sector 18",       status: "available" },
  { id: 6, lat: 28.68,   lng: 77.15,   name: "Dwarka Expressway Hub", status: "available" },
  { id: 7, lat: 28.6448, lng: 77.093,  name: "Gurgaon Cyber City",    status: "available" },
  { id: 8, lat: 28.5355, lng: 77.391,  name: "Greater Noida Hub",     status: "full"      },
];

const statusColor = { available: "#22c55e", busy: "#f97316", full: "#ef4444" };

const STATS = [
  { value: "3.3M",  label: "EVs on Road",       icon: "🚗", color: "#00d4ff" },
  { value: "12K",   label: "Charging Stations",  icon: "🔌", color: "#0066ff" },
  { value: "88K",   label: "Stations Needed",    icon: "📍", color: "#f97316" },
  { value: "2.4MT", label: "CO2 Saved/Year",     icon: "🌱", color: "#22c55e" },
];

const FEATURES = [
  { icon: "🗺",  title: "AI Route Planner",     desc: "Multi-stop charging itinerary with live availability, queue times & tariffs" },
  { icon: "📊",  title: "Demand Forecasting",   desc: "LSTM + Gradient Boosting models predict peak load by hour, day & season"    },
  { icon: "🔋",  title: "Vehicle-to-Grid",      desc: "Earn money by feeding surplus EV charge back to the grid during peak hours" },
  { icon: "🏛",  title: "Policy Dashboard",     desc: "Coverage heatmaps, investment priorities & CO2 savings for policymakers"    },
];

export default function Homepage({ onEnter }) {
  return (
    <div className="homepage">
      {/* Hero */}
      <div className="hero">
        <div className="hero-left">
          <div className="hero-badge">⚡ VOLTPATH AI · INDIA EV PLATFORM</div>
          <h1 className="hero-title">
            End Range Anxiety.<br />
            <span className="hero-gradient">Power India's EV Future.</span>
          </h1>
          <p className="hero-desc">
            AI-powered charging infrastructure optimization, real-time routing,
            demand forecasting, and Vehicle-to-Grid management — built for India's
            30% EV target by 2030.
          </p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={onEnter}>
              Launch Platform →
            </button>
            <div className="hero-meta">
              <span className="hero-meta-dot" />
              Live · Delhi NCR Network
            </div>
          </div>
          <div className="hero-stats">
            {STATS.map((s) => (
              <div key={s.label} className="hero-stat">
                <div className="hero-stat-value" style={{ color: s.color }}>
                  {s.icon} {s.value}
                </div>
                <div className="hero-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Map Preview */}
        <div className="hero-map-wrap">
          <div className="hero-map-label">
            <span className="status-dot" style={{ width: 7, height: 7 }} />
            Live Charging Network · Delhi NCR
          </div>
          <MapContainer
            center={[28.62, 77.22]}
            zoom={11}
            style={{ height: "100%", width: "100%" }}
            zoomControl={false}
            scrollWheelZoom={false}
            dragging={false}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution="&copy; CARTO"
            />
            {STATIONS.map((s) => (
              <Circle
                key={"h" + s.id}
                center={[s.lat, s.lng]}
                radius={2000}
                pathOptions={{
                  color: "transparent",
                  fillColor: statusColor[s.status],
                  fillOpacity: 0.08,
                }}
              />
            ))}
            {STATIONS.map((s) => (
              <Marker
                key={s.id}
                position={[s.lat, s.lng]}
                icon={makeIcon(statusColor[s.status], s.status === "available" ? "⚡" : "🔌")}
              >
                <Popup>
                  <div style={{ background: "#0d1b2e", color: "#e2e8f0", padding: "6px 10px", borderRadius: 8, fontSize: 12 }}>
                    <b style={{ color: "#00d4ff" }}>{s.name}</b><br />
                    <span style={{ color: statusColor[s.status], fontWeight: 700, textTransform: "uppercase" }}>
                      {s.status}
                    </span>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
          <div className="map-overlay-legend">
            <span><span style={{ color: "#22c55e" }}>●</span> Available</span>
            <span><span style={{ color: "#f97316" }}>●</span> Busy</span>
            <span><span style={{ color: "#ef4444" }}>●</span> Full</span>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="features-section">
        <div className="features-label">PLATFORM MODULES</div>
        <div className="features-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="feature-card" onClick={onEnter}>
              <div className="feature-icon">{f.icon}</div>
              <div className="feature-title">{f.title}</div>
              <div className="feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer bar */}
      <div className="homepage-footer">
        <span>Built for HackShastra 2.0 · PS-TRN-02</span>
        <span>OpenStreetMap · OSRM · FAME-II Data</span>
        <span>🇮🇳 India Net-Zero 2070</span>
      </div>
    </div>
  );
}
