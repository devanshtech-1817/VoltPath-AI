import { useState } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { MapContainer, TileLayer, Circle, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const CITIES = [
  { name:"Delhi NCR",   lat:28.61, lng:77.21, evs:820000,  stations:1840, gap:620,  co2:18.4, score:94, invest:2400, color:"#ef4444" },
  { name:"Mumbai",      lat:19.07, lng:72.87, evs:640000,  stations:1420, gap:480,  co2:14.2, score:88, invest:1900, color:"#f97316" },
  { name:"Bangalore",   lat:12.97, lng:77.59, evs:510000,  stations:1180, gap:390,  co2:11.8, score:82, invest:1600, color:"#f97316" },
  { name:"Hyderabad",   lat:17.38, lng:78.48, evs:380000,  stations:920,  gap:310,  co2:8.6,  score:74, invest:1200, color:"#eab308" },
  { name:"Chennai",     lat:13.08, lng:80.27, evs:290000,  stations:780,  gap:260,  co2:6.4,  score:68, invest:980,  color:"#eab308" },
  { name:"Pune",        lat:18.52, lng:73.85, evs:240000,  stations:620,  gap:210,  co2:5.2,  score:61, invest:820,  color:"#22c55e" },
  { name:"Ahmedabad",   lat:23.02, lng:72.57, evs:210000,  stations:540,  gap:180,  co2:4.8,  score:58, invest:720,  color:"#22c55e" },
  { name:"Kolkata",     lat:22.57, lng:88.36, evs:180000,  stations:460,  gap:160,  co2:4.1,  score:54, invest:640,  color:"#22c55e" },
];

const GROWTH_DATA = [
  {year:"2020",evs:0.3,stations:1.2},{year:"2021",evs:0.8,stations:2.1},
  {year:"2022",evs:1.4,stations:3.8},{year:"2023",evs:2.1,stations:6.2},
  {year:"2024",evs:3.3,stations:12.0},{year:"2025",evs:5.2,stations:18.0},
  {year:"2026",evs:8.1,stations:28.0},{year:"2027",evs:12.4,stations:42.0},
  {year:"2028",evs:18.2,stations:62.0},{year:"2029",evs:24.8,stations:85.0},
  {year:"2030",evs:30.0,stations:110.0},
];

const PIE_DATA = [
  { name:"DC Fast",  value:35, color:"#0066ff" },
  { name:"AC Fast",  value:40, color:"#00d4ff" },
  { name:"Slow AC",  value:20, color:"#8b5cf6" },
  { name:"DC Ultra", value:5,  color:"#f97316" },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{background:"#0d1b2e",border:"1px solid #1e3a5f",borderRadius:8,padding:"10px 14px",fontSize:12}}>
      <div style={{color:"#8a9ab0",marginBottom:6}}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{color:p.color||"#e2e8f0",fontWeight:600}}>{p.name}: {p.value}</div>
      ))}
    </div>
  );
};

export default function Policy() {
  const [selectedCity, setSelectedCity] = useState(null);

  return (
    <div style={{paddingBottom:24}}>
      <div className="stats-grid">
        {[
          { icon:"🚗", value:"3.3M",  label:"EV Fleet (2025)",      change:"Target: 30M by 2030", up:true,  accent:"linear-gradient(90deg,#0066ff,#00d4ff)" },
          { icon:"🔌", value:"12K",   label:"Public Stations",       change:"Gap: 88K needed",     up:false, accent:"linear-gradient(90deg,#ef4444,#f97316)" },
          { icon:"🌱", value:"2.4MT", label:"CO₂ Saved/Year",        change:"+18% vs 2024",        up:true,  accent:"linear-gradient(90deg,#22c55e,#00d4ff)" },
          { icon:"💸", value:"₹48K Cr",label:"Investment Needed",    change:"FAME-II + State",     up:false, accent:"linear-gradient(90deg,#8b5cf6,#f97316)" },
        ].map((s,i) => (
          <div key={i} className="stat-card" style={{"--accent":s.accent}}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className={"stat-change "+(s.up?"up":"down")}>{s.up?"▲":"▼"} {s.change}</div>
          </div>
        ))}
      </div>

      <div className="policy-layout">
        {/* Coverage Map */}
        <div className="policy-card full-width" style={{padding:0,overflow:"hidden",height:320}}>
          <div style={{padding:"16px 20px 12px",borderBottom:"1px solid #1e3a5f"}}>
            <div className="chart-title">National Coverage Heatmap</div>
            <div className="chart-subtitle">Circle size = EV density · Color = infrastructure gap severity</div>
          </div>
          <MapContainer center={[20.5, 78.9]} zoom={5} style={{height:260,width:"100%"}} zoomControl={false}>
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; CARTO'
            />
            {CITIES.map(c => (
              <Circle key={c.name}
                center={[c.lat, c.lng]}
                radius={c.evs / 2}
                pathOptions={{ color:c.color, fillColor:c.color, fillOpacity:0.25, weight:1.5 }}
              >
                <Popup>
                  <div style={{background:"#0d1b2e",color:"#e2e8f0",padding:"8px 12px",borderRadius:8,minWidth:160,fontSize:12}}>
                    <b style={{color:"#00d4ff"}}>{c.name}</b><br/>
                    EVs: {(c.evs/1000).toFixed(0)}K<br/>
                    Stations: {c.stations}<br/>
                    Gap: <span style={{color:"#ef4444",fontWeight:700}}>{c.gap} needed</span><br/>
                    CO₂ Saved: {c.co2}K tons/yr
                  </div>
                </Popup>
              </Circle>
            ))}
          </MapContainer>
        </div>

        {/* Investment Priority */}
        <div className="policy-card">
          <div className="chart-title" style={{marginBottom:4}}>Investment Priority Ranking</div>
          <div className="chart-subtitle" style={{marginBottom:14}}>Based on EV density, gap score & grid capacity</div>
          <div className="priority-list">
            {CITIES.slice(0,5).map((c,i) => (
              <div key={c.name} className="priority-item"
                style={{cursor:"pointer", borderColor: selectedCity===c.name?"#00d4ff":"#1e3a5f"}}
                onClick={() => setSelectedCity(selectedCity===c.name?null:c.name)}
              >
                <div className={"priority-rank rank-"+(i+1)}>{i+1}</div>
                <div className="priority-info">
                  <div className="priority-city">{c.name}</div>
                  <div className="priority-detail">Gap: {c.gap} stations · {c.evs/1000}K EVs</div>
                </div>
                <div className="priority-score">₹{c.invest}Cr</div>
              </div>
            ))}
          </div>
        </div>

        {/* Coverage by City */}
        <div className="policy-card">
          <div className="chart-title" style={{marginBottom:4}}>Coverage Score by City</div>
          <div className="chart-subtitle" style={{marginBottom:14}}>Higher = better infrastructure ratio</div>
          {CITIES.map(c => (
            <div key={c.name} className="coverage-bar-wrap">
              <div className="coverage-bar-label">
                <span>{c.name}</span>
                <span>{c.score}/100</span>
              </div>
              <div className="coverage-bar-track">
                <div className="coverage-bar-fill" style={{
                  width:c.score+"%",
                  background: c.score>80?"linear-gradient(90deg,#22c55e,#00d4ff)":
                               c.score>60?"linear-gradient(90deg,#eab308,#f97316)":
                               "linear-gradient(90deg,#ef4444,#f97316)"
                }}/>
              </div>
            </div>
          ))}
        </div>

        {/* EV + Station Growth */}
        <div className="policy-card full-width">
          <div className="chart-header" style={{marginBottom:14}}>
            <div>
              <div className="chart-title">EV Fleet & Station Growth Projection (2020–2030)</div>
              <div className="chart-subtitle">FAME-II trajectory · Millions of units</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={GROWTH_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f"/>
              <XAxis dataKey="year" tick={{fill:"#4a6080",fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"#4a6080",fontSize:11}} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip />}/>
              <Legend wrapperStyle={{fontSize:12,color:"#8a9ab0"}}/>
              <Line type="monotone" dataKey="evs"      name="EV Fleet (M)"    stroke="#00d4ff" strokeWidth={2.5} dot={{r:3,fill:"#00d4ff"}}/>
              <Line type="monotone" dataKey="stations" name="Stations (K)"    stroke="#22c55e" strokeWidth={2.5} dot={{r:3,fill:"#22c55e"}} strokeDasharray="5 3"/>
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Charger Type Mix */}
        <div className="policy-card">
          <div className="chart-title" style={{marginBottom:4}}>Charger Type Distribution</div>
          <div className="chart-subtitle" style={{marginBottom:14}}>Recommended mix for 2030 target</div>
          <div style={{display:"flex",alignItems:"center",gap:20}}>
            <ResponsiveContainer width={140} height={140}>
              <PieChart>
                <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={3}>
                  {PIE_DATA.map((e,i) => <Cell key={i} fill={e.color}/>)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{flex:1}}>
              {PIE_DATA.map(p => (
                <div key={p.name} style={{display:"flex",alignItems:"center",gap:8,marginBottom:8,fontSize:12}}>
                  <div style={{width:10,height:10,borderRadius:2,background:p.color,flexShrink:0}}/>
                  <span style={{color:"#8a9ab0",flex:1}}>{p.name}</span>
                  <span style={{color:"#e2e8f0",fontWeight:700}}>{p.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CO2 Impact */}
        <div className="policy-card">
          <div className="chart-title" style={{marginBottom:4}}>CO₂ Emission Savings</div>
          <div className="chart-subtitle" style={{marginBottom:14}}>Thousand metric tons per year</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={CITIES.slice(0,5)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f"/>
              <XAxis dataKey="name" tick={{fill:"#4a6080",fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"#4a6080",fontSize:10}} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip />}/>
              <Bar dataKey="co2" name="CO2 Saved (KT)" fill="#22c55e" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
