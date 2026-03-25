import { useState, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

const GRID_DATA = [
  {t:"12am",demand:40,supply:55},{t:"2am",demand:32,supply:48},
  {t:"4am",demand:28,supply:42},{t:"6am",demand:55,supply:60},
  {t:"8am",demand:88,supply:72},{t:"10am",demand:95,supply:80},
  {t:"12pm",demand:90,supply:85},{t:"2pm",demand:85,supply:88},
  {t:"4pm",demand:100,supply:82},{t:"6pm",demand:130,supply:75},
  {t:"8pm",demand:145,supply:68},{t:"10pm",demand:110,supply:90},
];

const EV_FLEET = [
  { id:"DL01EV2341", model:"Nexon EV",   battery:82, surplus:32, earnings:576,  eligible:true  },
  { id:"MH02EV8821", model:"MG ZS EV",   battery:91, surplus:41, earnings:738,  eligible:true  },
  { id:"KA03EV1122", model:"Kona EV",    battery:74, surplus:24, earnings:432,  eligible:true  },
  { id:"TN04EV5543", model:"Tigor EV",   battery:68, surplus:18, earnings:324,  eligible:true  },
  { id:"DL05EV9901", model:"Nexon EV",   battery:55, surplus:5,  earnings:90,   eligible:false },
  { id:"MH06EV3312", model:"MG ZS EV",   battery:88, surplus:38, earnings:684,  eligible:true  },
  { id:"UP07EV7723", model:"Kona EV",    battery:45, surplus:0,  earnings:0,    eligible:false },
  { id:"GJ08EV4456", model:"Nexon EV",   battery:79, surplus:29, earnings:522,  eligible:true  },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{background:"#0d1b2e",border:"1px solid #1e3a5f",borderRadius:8,padding:"10px 14px",fontSize:12}}>
      <div style={{color:"#8a9ab0",marginBottom:6}}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{color:p.color,fontWeight:600}}>{p.name}: {p.value} MW</div>
      ))}
    </div>
  );
};

export default function V2G() {
  const [v2gEnabled, setV2gEnabled]   = useState(false);
  const [activeEVs, setActiveEVs]     = useState([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [gridStatus, setGridStatus]   = useState("Normal");
  const [ticker, setTicker]           = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setTicker(t => t + 1), 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (v2gEnabled) {
      const eligible = EV_FLEET.filter(e => e.eligible);
      setActiveEVs(eligible);
      setTotalEarnings(eligible.reduce((s, e) => s + e.earnings, 0));
      setGridStatus(ticker % 3 === 0 ? "High Demand" : ticker % 3 === 1 ? "Peak Alert" : "Balanced");
    } else {
      setActiveEVs([]);
      setTotalEarnings(0);
      setGridStatus("Normal");
    }
  }, [v2gEnabled, ticker]);

  const totalSurplus = activeEVs.reduce((s, e) => s + e.surplus, 0);
  const gridColor = gridStatus === "High Demand" ? "#f97316" : gridStatus === "Peak Alert" ? "#ef4444" : "#22c55e";

  return (
    <div style={{paddingBottom:24}}>
      <div className="stats-grid">
        {[
          { icon:"⚡", value: v2gEnabled ? activeEVs.length+"" : "0",    label:"Active V2G EVs",    accent:"linear-gradient(90deg,#0066ff,#00d4ff)" },
          { icon:"🔋", value: v2gEnabled ? totalSurplus+" kWh" : "0 kWh", label:"Surplus Available", accent:"linear-gradient(90deg,#22c55e,#00d4ff)" },
          { icon:"💰", value: v2gEnabled ? "₹"+totalEarnings : "₹0",      label:"Est. Earnings/Mo",  accent:"linear-gradient(90deg,#f97316,#ffd700)" },
          { icon:"🌐", value: v2gEnabled ? (totalSurplus*0.001).toFixed(1)+" MW" : "0 MW", label:"Grid Contribution", accent:"linear-gradient(90deg,#8b5cf6,#0066ff)" },
        ].map((s,i) => (
          <div key={i} className="stat-card" style={{"--accent":s.accent}}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="v2g-grid">
        {/* V2G Master Control */}
        <div className="v2g-card">
          <div className="v2g-toggle-row">
            <div>
              <div className="section-title">V2G Master Control</div>
              <div className="section-sub">Feed surplus energy to grid</div>
            </div>
            <button className={"toggle-switch"+(v2gEnabled?" on":"")} onClick={() => setV2gEnabled(!v2gEnabled)}>
              <div className="toggle-knob" />
            </button>
          </div>

          <div className="earnings-display">
            <div className="earnings-amount">
              {v2gEnabled ? "₹"+totalEarnings.toLocaleString() : "₹0"}
            </div>
            <div className="earnings-label">Estimated monthly earnings</div>
          </div>

          {v2gEnabled && (
            <div style={{marginTop:16}}>
              {[
                ["Sell Price",   "₹18/kWh",       "#00d4ff"],
                ["Peak Hours",   "6PM – 10PM",     "#f97316"],
                ["Grid Status",  gridStatus,        gridColor],
                ["Tariff Saved", "₹12/kWh avg",    "#22c55e"],
              ].map(([label,val,color]) => (
                <div key={label} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #0f2040",fontSize:13}}>
                  <span style={{color:"#8a9ab0"}}>{label}</span>
                  <span style={{color,fontWeight:700}}>{val}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Grid Demand vs Supply */}
        <div className="v2g-card">
          <div className="chart-header" style={{marginBottom:14}}>
            <div>
              <div className="chart-title">Grid Demand vs Supply</div>
              <div className="chart-subtitle">24-hour profile · MW</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={GRID_DATA}>
              <defs>
                <linearGradient id="demG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="supG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f"/>
              <XAxis dataKey="t" tick={{fill:"#4a6080",fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"#4a6080",fontSize:10}} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip />}/>
              <Area type="monotone" dataKey="demand" name="Demand" stroke="#ef4444" fill="url(#demG)" strokeWidth={2}/>
              <Area type="monotone" dataKey="supply" name="Supply" stroke="#22c55e" fill="url(#supG)" strokeWidth={2}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* EV Fleet Table */}
        <div className="v2g-card full-width">
          <div className="chart-header" style={{marginBottom:14}}>
            <div>
              <div className="chart-title">EV Fleet — V2G Eligibility</div>
              <div className="chart-subtitle">Vehicles with &gt;60% battery are eligible to participate</div>
            </div>
            <span className="topbar-badge">{EV_FLEET.filter(e=>e.eligible).length} Eligible</span>
          </div>
          <div className="ev-list" style={{maxHeight:280}}>
            {EV_FLEET.map(ev => (
              <div key={ev.id} className="ev-row" style={{
                opacity: (!v2gEnabled && !ev.eligible) ? 0.4 : 1,
                borderLeft: ev.eligible ? "2px solid #00d4ff22" : "2px solid #ef444422"
              }}>
                <span style={{color:"#4a6080",fontFamily:"monospace",fontSize:11,minWidth:110}}>{ev.id}</span>
                <span style={{color:"#e2e8f0",minWidth:90}}>{ev.model}</span>
                <div className="ev-battery-bar" style={{minWidth:80}}>
                  <div className="ev-battery-fill" style={{
                    width:ev.battery+"%",
                    background: ev.battery>70?"linear-gradient(90deg,#0066ff,#00d4ff)":"linear-gradient(90deg,#f97316,#ef4444)"
                  }}/>
                </div>
                <span style={{color: ev.battery>70?"#00d4ff":"#f97316",fontWeight:700,minWidth:36}}>{ev.battery}%</span>
                <span style={{color:"#8a9ab0",minWidth:70}}>+{ev.surplus} kWh</span>
                <span style={{
                  color: ev.eligible?"#22c55e":"#ef4444",
                  fontWeight:700,
                  fontSize:11,
                  minWidth:60
                }}>
                  {ev.eligible ? (v2gEnabled?"ACTIVE":"READY") : "LOW BAT"}
                </span>
                <span style={{color:"#ffd700",fontWeight:700,marginLeft:"auto"}}>
                  {ev.earnings > 0 ? "₹"+ev.earnings : "—"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Earnings Breakdown */}
        <div className="v2g-card full-width">
          <div className="chart-header" style={{marginBottom:14}}>
            <div className="chart-title">Surplus Energy by Vehicle</div>
            <div className="chart-subtitle">kWh available for grid export</div>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={EV_FLEET.filter(e=>e.eligible)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f"/>
              <XAxis dataKey="id" tick={{fill:"#4a6080",fontSize:9}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"#4a6080",fontSize:10}} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip />}/>
              <Bar dataKey="surplus" name="Surplus kWh" fill="#0066ff" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
