import { useState } from "react";
import "./App.css";
import MapView from "./MapView";
import Forecast from "./Forecast";
import V2G from "./V2G";
import Policy from "./Policy";
import Homepage from "./Homepage";

const NAV = [
  { id: "map",      icon: "🗺",  label: "Route Planner" },
  { id: "forecast", icon: "📊",  label: "Demand Forecast" },
  { id: "v2g",      icon: "🔋",  label: "V2G Grid" },
  { id: "policy",   icon: "🏛",  label: "Policy Dashboard" },
];

const PAGE_TITLES = {
  map:      "EV Route Planner",
  forecast: "Demand Forecasting",
  v2g:      "Vehicle-to-Grid",
  policy:   "Policy Dashboard",
};

export default function App() {
  const [activeTab, setActiveTab]       = useState("map");
  const [battery, setBattery]           = useState(65);
  const [destination, setDestination]   = useState("");
  const [vehicleModel, setVehicleModel] = useState("Tata Nexon EV");
  const [showHome, setShowHome]         = useState(true);

  if (showHome) {
    return <Homepage onEnter={() => setShowHome(false)} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo" style={{cursor:"pointer"}} onClick={() => setShowHome(true)}>⚡</div>
        <div className="sidebar-divider" />
        {NAV.map(n => (
          <div
            key={n.id}
            className={"nav-item" + (activeTab === n.id ? " active" : "")}
            onClick={() => setActiveTab(n.id)}
          >
            <span>{n.icon}</span>
            <span className="nav-tooltip">{n.label}</span>
          </div>
        ))}
        <div style={{flex:1}} />
        <div className="nav-item" onClick={() => setShowHome(true)} style={{marginBottom:8}}>
          <span>🏠</span>
          <span className="nav-tooltip">Home</span>
        </div>
      </aside>

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-title">{PAGE_TITLES[activeTab]}</div>
          <span className="topbar-badge">VoltPath AI</span>
          <div className="topbar-spacer" />
          <div className="topbar-status">
            <div className="status-dot" />
            Live Data
          </div>
          <div className="topbar-status" style={{ marginLeft: 16 }}>
            🇮🇳 India Network
          </div>
        </div>

        <div
          className="page-container"
          style={activeTab === "map" ? { overflow: "hidden", height: "calc(100vh - 56px)" } : {}}
        >
          {activeTab === "map" && (
            <MapView
              battery={battery}
              setBattery={setBattery}
              destination={destination}
              setDestination={setDestination}
              vehicleModel={vehicleModel}
              setVehicleModel={setVehicleModel}
            />
          )}
          {activeTab === "forecast" && <Forecast />}
          {activeTab === "v2g"      && <V2G />}
          {activeTab === "policy"   && <Policy />}
        </div>
      </div>
    </div>
  );
}
