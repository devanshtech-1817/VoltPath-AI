
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useState, useRef, useCallback } from 'react';
import 'leaflet/dist/leaflet.css';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

L.Marker.prototype.options.icon = L.icon({ iconUrl, shadowUrl });

const makeIcon = (color, emoji, size = 32) => L.divIcon({
  className: '',
  html: `<div style="background:${color};width:${size}px;height:${size}px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:${size * 0.5}px;border:2px solid rgba(255,255,255,0.3);box-shadow:0 0 12px ${color}88;">${emoji}</div>`,
  iconSize: [size, size],
  iconAnchor: [size / 2, size / 2],
});

const STATIONS_BASE = [
  { id:1, lat:28.6139, lng:77.2090, name:"Connaught Place Hub",   type:"DC Fast",  power:"150kW", wait:5,  tariff:18, status:"available" },
  { id:2, lat:28.6304, lng:77.2177, name:"Karol Bagh Station",    type:"AC Fast",  power:"50kW",  wait:12, tariff:14, status:"busy"      },
  { id:3, lat:28.5921, lng:77.2290, name:"Lajpat Nagar Charger",  type:"DC Fast",  power:"120kW", wait:0,  tariff:16, status:"available" },
  { id:4, lat:28.6562, lng:77.2410, name:"Rohini EV Point",       type:"Slow AC",  power:"22kW",  wait:25, tariff:10, status:"busy"      },
  { id:5, lat:28.5700, lng:77.3200, name:"Noida Sector 18",       type:"DC Fast",  power:"180kW", wait:3,  tariff:20, status:"available" },
  { id:6, lat:28.6800, lng:77.1500, name:"Dwarka Expressway Hub", type:"AC Fast",  power:"60kW",  wait:8,  tariff:15, status:"available" },
  { id:7, lat:28.6448, lng:77.0930, name:"Gurgaon Cyber City",    type:"DC Ultra", power:"350kW", wait:0,  tariff:22, status:"available" },
  { id:8, lat:28.5355, lng:77.3910, name:"Greater Noida Hub",     type:"DC Fast",  power:"150kW", wait:15, tariff:17, status:"full"      },
];

// AI-suggested new station placements (gaps in coverage)
const SUGGESTED_STATIONS = [
  { id:'s1', lat:28.6720, lng:77.3100, name:"Suggested: Shahdara Gap",      reason:"High EV density, 0 stations in 5km radius", score:94 },
  { id:'s2', lat:28.5500, lng:77.1800, name:"Suggested: Mehrauli Corridor", reason:"Highway corridor, 12K daily vehicles",       score:88 },
  { id:'s3', lat:28.6950, lng:77.1200, name:"Suggested: Rohtak Road Hub",   reason:"Industrial zone, fleet operator demand",     score:82 },
  { id:'s4', lat:28.5200, lng:77.2800, name:"Suggested: Faridabad Entry",   reason:"Inter-city corridor, range anxiety hotspot", score:79 },
];

const VEHICLES = [
  { name:"Tata Nexon EV",   range:312, battery:40.5, petrolEq:8.5  },
  { name:"MG ZS EV",        range:461, battery:50.3, petrolEq:9.2  },
  { name:"Hyundai Kona EV", range:452, battery:39.2, petrolEq:8.8  },
  { name:"Tata Tigor EV",   range:306, battery:26.0, petrolEq:7.5  },
  { name:"Ola S1 Pro",      range:181, battery:3.97, petrolEq:45.0 },
  { name:"Ather 450X",      range:146, battery:2.9,  petrolEq:50.0 },
];

// Weather impact on range (temp in Celsius → range multiplier)
const WEATHER_IMPACT = {
  cold: { label:"Cold (<10°C)",  icon:"🥶", factor:0.78, tip:"Battery loses ~22% range in cold" },
  cool: { label:"Cool (10-20°C)",icon:"🌤", factor:0.92, tip:"Slight range reduction"            },
  ideal:{ label:"Ideal (20-30°C)",icon:"☀️", factor:1.00, tip:"Optimal battery performance"      },
  hot:  { label:"Hot (30-40°C)", icon:"🌡", factor:0.88, tip:"AC load reduces range ~12%"        },
  vhot: { label:"Very Hot (>40°C)",icon:"🔥",factor:0.82, tip:"Heavy AC load, ~18% range loss"   },
};

const USER_LOC = [28.6139, 77.2090];
const DEST_LOC = [28.6448, 77.0930];
const PETROL_PRICE = 106; // ₹/litre

function FlyTo({ coords }) {
  const map = useMap();
  useEffect(() => { if (coords) map.flyTo(coords, 13, { duration: 1.2 }); }, [coords, map]);
  return null;
}

function AnimatedRoute({ coords, color }) {
  const [drawn, setDrawn] = useState([]);
  const frameRef = useRef(null);

  useEffect(() => {
    if (!coords.length) { setDrawn([]); return; }
    setDrawn([]);
    let i = 0;
    const step = Math.max(1, Math.floor(coords.length / 80));
    function animate() {
      i += step;
      setDrawn(coords.slice(0, Math.min(i, coords.length)));
      if (i < coords.length) frameRef.current = requestAnimationFrame(animate);
    }
    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [coords]);

  if (!drawn.length) return null;
  return (
    <>
      <Polyline positions={drawn} pathOptions={{ color: "#1e3a5f", weight: 8, opacity: 0.5 }} />
      <Polyline positions={drawn} pathOptions={{ color, weight: 4, opacity: 1 }} />
    </>
  );
}

function dist(a, b) {
  return Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2)) * 111;
}

function Toast({ toasts }) {
  return (
    <div style={{ position:'fixed', top:72, right:20, zIndex:9999, display:'flex', flexDirection:'column', gap:8 }}>
      {toasts.map(t => (
        <div key={t.id} className={"toast toast-" + t.type}>
          <span>{t.icon}</span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

export default function MapView({ battery, setBattery, destination, setDestination, vehicleModel, setVehicleModel }) {
  const [stations, setStations]         = useState(STATIONS_BASE);
  const [routeCoords, setRouteCoords]   = useState([]);
  const [loading, setLoading]           = useState(false);
  const [showHeatmap, setShowHeatmap]   = useState(true);
  const [showSuggested, setShowSuggested] = useState(false);
  const [itinerary, setItinerary]       = useState(null);
  const [flyTarget, setFlyTarget]       = useState(null);
  const [weather, setWeather]           = useState("ideal");
  const [toasts, setToasts]             = useState([]);
  const toastId                         = useRef(0);

  const addToast = useCallback((msg, type = "info", icon = "⚡") => {
    const id = ++toastId.current;
    setToasts(t => [...t, { id, msg, type, icon }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);

  // Queue simulation — randomly update wait times & statuses every 5s
  useEffect(() => {
    const interval = setInterval(() => {
      setStations(prev => prev.map(s => {
        if (s.status === "full") return s;
        const delta = Math.floor(Math.random() * 5) - 2;
        const newWait = Math.max(0, s.wait + delta);
        const newStatus = newWait === 0 ? "available" : newWait > 20 ? "busy" : s.status;
        if (newStatus !== s.status && newStatus === "full") {
          addToast(`${s.name} is now FULL — rerouting suggested`, "warn", "⚠️");
        }
        if (s.status === "busy" && newStatus === "available") {
          addToast(`${s.name} is now available!`, "success", "✅");
        }
        return { ...s, wait: newWait, status: newStatus };
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, [addToast]);

  const wFactor = WEATHER_IMPACT[weather].factor;
  const vehicle = VEHICLES.find(v => v.name === vehicleModel) || VEHICLES[0];
  const currentRange = (battery / 100) * vehicle.range * wFactor;
  const destDist = dist(USER_LOC, DEST_LOC);
  const needsCharge = currentRange < destDist;

  const nearest = stations
    .filter(s => s.status !== "full")
    .reduce((best, s) => {
      const d = dist(USER_LOC, [s.lat, s.lng]);
      return d < dist(USER_LOC, [best.lat, best.lng]) ? s : best;
    }, stations[0]);

  // Cost calculator
  function calcCost(distKm, chargeNeeded) {
    const kwhNeeded = chargeNeeded ? (vehicle.battery * (1 - battery / 100)) * 0.6 : 0;
    const chargeCost = kwhNeeded * (nearest?.tariff || 18);
    const petrolCost = (distKm / vehicle.petrolEq) * PETROL_PRICE;
    const evEnergyCost = (distKm / vehicle.range) * vehicle.battery * (nearest?.tariff || 18);
    const saving = petrolCost - evEnergyCost;
    return { chargeCost: Math.round(chargeCost), petrolCost: Math.round(petrolCost), saving: Math.round(saving), evEnergyCost: Math.round(evEnergyCost) };
  }

  function buildRoute() {
    setLoading(true);
    addToast("Computing optimal route...", "info", "🗺");
    const stops = needsCharge
      ? [USER_LOC, [nearest.lat, nearest.lng], DEST_LOC]
      : [USER_LOC, DEST_LOC];

    const coords = stops.map(s => s[1] + "," + s[0]).join(";");
    const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`;

    fetch(url)
      .then(r => r.json())
      .then(data => {
        if (!data.routes?.length) return;
        const line = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
        setRouteCoords(line);
        const legs = data.routes[0].legs;
        const totalDist = legs.reduce((s, l) => s + l.distance, 0) / 1000;
        const totalTime = legs.reduce((s, l) => s + l.duration, 0) / 60;
        const cost = calcCost(totalDist, needsCharge);
        setItinerary({ stops, totalDist: totalDist.toFixed(1), totalTime: Math.round(totalTime), needsCharge, nearest, cost });
        setFlyTarget(USER_LOC);
        if (needsCharge) {
          addToast(`Charging stop added at ${nearest.name}`, "warn", "🔌");
        } else {
          addToast("Direct route — enough charge!", "success", "✅");
        }
      })
      .catch(() => addToast("Route fetch failed — check connection", "warn", "❌"))
      .finally(() => setLoading(false));
  }

  const statusColor = { available: "#22c55e", busy: "#f97316", full: "#ef4444" };
  const typeTag     = { "DC Fast":"tag-dc", "DC Ultra":"tag-dc", "AC Fast":"tag-fast", "Slow AC":"tag-slow" };
  const wInfo       = WEATHER_IMPACT[weather];

  return (
    <div className="map-page">
      <Toast toasts={toasts} />

      <div className="map-wrapper">
        <MapContainer center={USER_LOC} zoom={12} style={{ height:"100%", width:"100%" }} zoomControl={false}>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          />
          {flyTarget && <FlyTo coords={flyTarget} />}

          {/* Coverage heatmap */}
          {showHeatmap && stations.map(s => (
            <Circle key={"h" + s.id} center={[s.lat, s.lng]} radius={2200}
              pathOptions={{ color:"transparent", fillColor: s.status==="available"?"#00d4ff":"#f97316", fillOpacity:0.07 }}
            />
          ))}

          {/* AI suggested placements */}
          {showSuggested && SUGGESTED_STATIONS.map(s => (
            <Marker key={s.id} position={[s.lat, s.lng]} icon={makeIcon("#8b5cf6", "📌", 28)}>
              <Popup>
                <div style={{minWidth:180,background:"#0d1b2e",color:"#e2e8f0",padding:"8px 12px",borderRadius:8,fontSize:12}}>
                  <b style={{color:"#8b5cf6"}}>{s.name}</b><br/>
                  <span style={{color:"#94a3b8"}}>{s.reason}</span><br/>
                  <span style={{color:"#00d4ff",fontWeight:700}}>AI Score: {s.score}/100</span>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* User */}
          <Marker position={USER_LOC} icon={makeIcon("#22c55e","📍")}>
            <Popup>
              <div style={{background:"#0d1b2e",color:"#e2e8f0",padding:"6px 10px",borderRadius:8,fontSize:12}}>
                <b>Your Location</b><br/>
                Battery: {battery}% · Range: {currentRange.toFixed(0)} km<br/>
                <span style={{color: wInfo.icon === "☀️" ? "#22c55e" : "#f97316"}}>{wInfo.icon} {wInfo.label}</span>
              </div>
            </Popup>
          </Marker>

          {/* Destination */}
          <Marker position={DEST_LOC} icon={makeIcon("#f97316","🏁")}>
            <Popup><div style={{background:"#0d1b2e",color:"#e2e8f0",padding:"6px 10px",borderRadius:8,fontSize:12}}><b>Destination</b><br/>Gurgaon Cyber City</div></Popup>
          </Marker>

          {/* Stations with live queue */}
          {stations.map(s => (
            <Marker key={s.id} position={[s.lat, s.lng]}
              icon={makeIcon(statusColor[s.status], s.status==="available"?"⚡":"🔌")}
            >
              <Popup>
                <div style={{minWidth:170,background:"#0d1b2e",color:"#e2e8f0",padding:"8px 12px",borderRadius:8,fontSize:12}}>
                  <b style={{color:"#00d4ff"}}>{s.name}</b><br/>
                  <span style={{color:"#94a3b8"}}>{s.type} · {s.power}</span><br/>
                  <span style={{color:statusColor[s.status],fontWeight:700,textTransform:"uppercase"}}>{s.status}</span><br/>
                  <span style={{color:"#94a3b8"}}>
                    {s.wait > 0 ? `Queue: ~${s.wait} min` : "No wait ✓"}
                  </span><br/>
                  <span style={{color:"#94a3b8"}}>₹{s.tariff}/kWh</span>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Animated route */}
          <AnimatedRoute coords={routeCoords} color={needsCharge ? "#f97316" : "#00d4ff"} />
        </MapContainer>

        <div className="map-overlay-controls">
          <button className={"map-control-btn" + (showHeatmap ? " active" : "")} onClick={() => setShowHeatmap(!showHeatmap)}>
            🌡 Coverage Heat
          </button>
          <button className={"map-control-btn" + (showSuggested ? " active" : "")} onClick={() => { setShowSuggested(!showSuggested); if (!showSuggested) addToast("Showing AI-suggested station placements", "info", "📌"); }}>
            📌 AI Placements
          </button>
        </div>

        <div className="map-legend">
          <div className="legend-item"><div className="legend-dot" style={{background:"#22c55e"}} />Available</div>
          <div className="legend-item"><div className="legend-dot" style={{background:"#f97316"}} />Busy</div>
          <div className="legend-item"><div className="legend-dot" style={{background:"#ef4444"}} />Full</div>
          <div className="legend-item"><div className="legend-dot" style={{background:"#8b5cf6"}} />AI Suggested</div>
          <div className="legend-item"><div className="legend-dot" style={{background:"#00d4ff"}} />Route</div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="route-panel">

        {/* Vehicle */}
        <div className="panel-section">
          <div className="panel-label">Vehicle</div>
          <select className="input-field" value={vehicleModel} onChange={e => setVehicleModel(e.target.value)}>
            {VEHICLES.map(v => <option key={v.name}>{v.name}</option>)}
          </select>
        </div>

        {/* Battery + Weather */}
        <div className="panel-section">
          <div className="panel-label">Battery & Weather</div>
          <div className="battery-row">
            <span style={{fontSize:13,color:"#4a6080"}}>🔋</span>
            <input type="range" min={5} max={100} value={battery}
              onChange={e => setBattery(Number(e.target.value))} className="battery-slider" />
            <span className="battery-value">{battery}%</span>
          </div>
          <div style={{fontSize:11,color:"#4a6080",marginTop:6,marginBottom:12}}>
            Adj. range: <span style={{color:"#00d4ff",fontWeight:700}}>{currentRange.toFixed(0)} km</span>
            &nbsp;·&nbsp;{vehicle.battery} kWh
          </div>

          {/* Weather selector */}
          <div className="panel-label" style={{marginBottom:8}}>Weather Condition</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
            {Object.entries(WEATHER_IMPACT).map(([key, w]) => (
              <button key={key}
                onClick={() => { setWeather(key); addToast(`${w.tip}`, "info", w.icon); }}
                style={{
                  padding:"5px 10px", borderRadius:8, fontSize:11, fontWeight:600, cursor:"pointer",
                  background: weather===key ? "rgba(0,212,255,0.15)" : "#0d1b2e",
                  border: weather===key ? "1px solid #00d4ff" : "1px solid #1e3a5f",
                  color: weather===key ? "#00d4ff" : "#4a6080",
                  transition:"all 0.2s"
                }}
              >{w.icon} {key === "vhot" ? ">40°C" : key === "hot" ? "30-40°C" : key === "ideal" ? "20-30°C" : key === "cool" ? "10-20°C" : "<10°C"}</button>
            ))}
          </div>
          {wFactor < 1 && (
            <div style={{marginTop:8,fontSize:11,color:"#f97316",background:"rgba(249,115,22,0.08)",padding:"6px 10px",borderRadius:6,border:"1px solid rgba(249,115,22,0.2)"}}>
              {wInfo.icon} {wInfo.tip} ({Math.round((1-wFactor)*100)}% reduction)
            </div>
          )}
        </div>

        {/* Destination */}
        <div className="panel-section">
          <div className="panel-label">Destination</div>
          <div className="input-group">
            <div className="input-icon-wrap">
              <span className="input-icon">📍</span>
              <input className="input-field" value="Connaught Place, Delhi" readOnly />
            </div>
            <div className="input-icon-wrap">
              <span className="input-icon">🏁</span>
              <input className="input-field" placeholder="Enter destination..."
                value={destination} onChange={e => setDestination(e.target.value)} />
            </div>
            <button className="route-btn" onClick={buildRoute} disabled={loading}>
              {loading ? "⏳ Computing Route..." : "⚡ Get Optimal Route"}
            </button>
          </div>
        </div>

        {/* Itinerary + Cost */}
        {itinerary && (
          <div className="panel-section">
            <div className="panel-label">Charging Itinerary</div>
            <div style={{marginBottom:12}}>
              <div className="itinerary-stop">
                <div className="stop-icon origin">📍</div>
                <div className="stop-line" />
                <div className="stop-info">
                  <div className="stop-name">Connaught Place</div>
                  <div className="stop-meta">Start · Battery {battery}% · {currentRange.toFixed(0)} km range</div>
                </div>
              </div>
              {itinerary.needsCharge && (
                <div className="itinerary-stop">
                  <div className="stop-icon charge">⚡</div>
                  <div className="stop-line" />
                  <div className="stop-info">
                    <div className="stop-name">{itinerary.nearest.name}</div>
                    <div className="stop-meta">
                      {itinerary.nearest.type} · {itinerary.nearest.power}
                      {itinerary.nearest.wait > 0 ? ` · ~${itinerary.nearest.wait} min wait` : " · No wait"}
                    </div>
                    <div style={{marginTop:4,display:"flex",gap:6}}>
                      <span className={"tag " + (typeTag[itinerary.nearest.type] || "tag-slow")}>{itinerary.nearest.type}</span>
                      <span className="tag tag-fast">₹{itinerary.nearest.tariff}/kWh</span>
                    </div>
                  </div>
                </div>
              )}
              <div className="itinerary-stop">
                <div className="stop-icon dest">🏁</div>
                <div className="stop-info">
                  <div className="stop-name">Gurgaon Cyber City</div>
                  <div className="stop-meta">Destination</div>
                </div>
              </div>
            </div>

            {/* Trip summary */}
            <div style={{background:"#060d1a",borderRadius:8,padding:"10px 12px",fontSize:12,color:"#8a9ab0",display:"flex",gap:16,marginBottom:12}}>
              <span>🛣 <b style={{color:"#e2e8f0"}}>{itinerary.totalDist} km</b></span>
              <span>⏱ <b style={{color:"#e2e8f0"}}>{itinerary.totalTime} min</b></span>
              <span>🔌 <b style={{color: itinerary.needsCharge?"#f97316":"#22c55e"}}>{itinerary.needsCharge?"1 stop":"Direct"}</b></span>
            </div>

            {/* Cost calculator */}
            <div className="panel-label">Trip Cost Calculator</div>
            <div style={{background:"#060d1a",borderRadius:10,padding:"12px",border:"1px solid #1e3a5f"}}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:12,padding:"5px 0",borderBottom:"1px solid #0f2040"}}>
                <span style={{color:"#4a6080"}}>⚡ EV energy cost</span>
                <span style={{color:"#00d4ff",fontWeight:700}}>₹{itinerary.cost.evEnergyCost}</span>
              </div>
              {itinerary.needsCharge && (
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12,padding:"5px 0",borderBottom:"1px solid #0f2040"}}>
                  <span style={{color:"#4a6080"}}>🔌 Charging cost</span>
                  <span style={{color:"#f97316",fontWeight:700}}>₹{itinerary.cost.chargeCost}</span>
                </div>
              )}
              <div style={{display:"flex",justifyContent:"space-between",fontSize:12,padding:"5px 0",borderBottom:"1px solid #0f2040"}}>
                <span style={{color:"#4a6080"}}>⛽ Petrol equivalent</span>
                <span style={{color:"#94a3b8",textDecoration:"line-through"}}>₹{itinerary.cost.petrolCost}</span>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:13,padding:"8px 0 2px"}}>
                <span style={{color:"#e2e8f0",fontWeight:700}}>💰 You save</span>
                <span style={{color:"#22c55e",fontWeight:800,fontSize:15}}>₹{itinerary.cost.saving}</span>
              </div>
            </div>
          </div>
        )}

        {/* Nearby Stations with live queue */}
        <div className="panel-section">
          <div className="panel-label" style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span>Nearby Stations</span>
            <span style={{fontSize:10,color:"#22c55e",fontWeight:600}}>● LIVE</span>
          </div>
          {stations.slice(0, 4).map(s => (
            <div key={s.id} className="station-card" onClick={() => setFlyTarget([s.lat, s.lng])}>
              <div className="station-card-header">
                <span className="station-name">{s.name}</span>
                <span className={"station-status status-" + s.status}>{s.status}</span>
              </div>
              <div className="station-meta">
                <span>{s.type}</span>
                <span>{s.power}</span>
                <span>₹{s.tariff}/kWh</span>
                <span style={{color: s.wait===0?"#22c55e":"#f97316"}}>
                  {s.wait === 0 ? "No wait" : `~${s.wait}m`}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* AI Placement summary */}
        {showSuggested && (
          <div className="panel-section">
            <div className="panel-label">AI Station Recommendations</div>
            {SUGGESTED_STATIONS.map(s => (
              <div key={s.id} className="station-card" style={{borderColor:"#8b5cf633"}}
                onClick={() => setFlyTarget([s.lat, s.lng])}>
                <div className="station-card-header">
                  <span className="station-name" style={{color:"#8b5cf6"}}>{s.name.replace("Suggested: ","")}</span>
                  <span style={{fontSize:11,fontWeight:700,color:"#8b5cf6"}}>Score {s.score}</span>
                </div>
                <div style={{fontSize:11,color:"#4a6080",marginTop:2}}>{s.reason}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
