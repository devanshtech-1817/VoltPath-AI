import { useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

const HOURLY = [
  {h:"12am",demand:18,predicted:20},{h:"2am",demand:12,predicted:14},
  {h:"4am",demand:8,predicted:10},{h:"6am",demand:22,predicted:25},
  {h:"8am",demand:65,predicted:70},{h:"10am",demand:80,predicted:78},
  {h:"12pm",demand:72,predicted:75},{h:"2pm",demand:68,predicted:72},
  {h:"4pm",demand:85,predicted:88},{h:"6pm",demand:120,predicted:118},
  {h:"8pm",demand:135,predicted:130},{h:"10pm",demand:95,predicted:98},
];

const WEEKLY = [
  {day:"Mon",sessions:420,revenue:75600},{day:"Tue",sessions:380,revenue:68400},
  {day:"Wed",sessions:450,revenue:81000},{day:"Thu",sessions:510,revenue:91800},
  {day:"Fri",sessions:620,revenue:111600},{day:"Sat",sessions:780,revenue:140400},
  {day:"Sun",sessions:690,revenue:124200},
];

const SEASONAL = [
  {month:"Jan",demand:60,growth:8},{month:"Feb",demand:65,growth:10},
  {month:"Mar",demand:72,growth:12},{month:"Apr",demand:80,growth:15},
  {month:"May",demand:95,growth:18},{month:"Jun",demand:88,growth:14},
  {month:"Jul",demand:82,growth:11},{month:"Aug",demand:85,growth:13},
  {month:"Sep",demand:90,growth:16},{month:"Oct",demand:105,growth:20},
  {month:"Nov",demand:118,growth:24},{month:"Dec",demand:125,growth:28},
];

const CITIES = [
  { name:"Delhi NCR",    peak:135, avg:72, growth:"+28%", stations:1840, gap:620  },
  { name:"Mumbai",       peak:118, avg:65, growth:"+22%", stations:1420, gap:480  },
  { name:"Bangalore",    peak:102, avg:58, growth:"+31%", stations:1180, gap:390  },
  { name:"Hyderabad",    peak:88,  avg:50, growth:"+19%", stations:920,  gap:310  },
  { name:"Chennai",      peak:76,  avg:44, growth:"+17%", stations:780,  gap:260  },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{background:"#0d1b2e",border:"1px solid #1e3a5f",borderRadius:8,padding:"10px 14px",fontSize:12}}>
      <div style={{color:"#8a9ab0",marginBottom:6}}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{color:p.color,fontWeight:600}}>{p.name}: {p.value}</div>
      ))}
    </div>
  );
};

export default function Forecast() {
  const [tab, setTab]     = useState("hourly");
  const [city, setCity]   = useState("Delhi NCR");
  const cityData = CITIES.find(c => c.name === city) || CITIES[0];

  return (
    <div style={{paddingBottom:24}}>
      <div className="stats-grid">
        {[
          { icon:"⚡", value:"135", label:"Peak Load (kW)", change:"+12% vs last week", up:true,  accent:"linear-gradient(90deg,#0066ff,#00d4ff)" },
          { icon:"📈", value:"+28%", label:"YoY Growth",    change:"FAME-II impact",    up:true,  accent:"linear-gradient(90deg,#22c55e,#00d4ff)" },
          { icon:"🕒", value:"8PM",  label:"Peak Hour",     change:"6PM–10PM window",   up:false, accent:"linear-gradient(90deg,#f97316,#ef4444)" },
          { icon:"🔌", value:"4.2M", label:"Sessions/Month",change:"+340K this month",  up:true,  accent:"linear-gradient(90deg,#8b5cf6,#0066ff)" },
        ].map((s,i) => (
          <div key={i} className="stat-card" style={{"--accent":s.accent}}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className={"stat-change "+(s.up?"up":"down")}>{s.up?"▲":"▼"} {s.change}</div>
          </div>
        ))}
      </div>

      <div className="alert-banner">
        ⚠️ Peak demand surge predicted tonight 8PM–10PM in Delhi NCR. Recommend activating 340 additional V2G units.
      </div>

      <div className="chart-section">
        <div className="chart-header">
          <div>
            <div className="chart-title">Charging Demand Forecast</div>
            <div className="chart-subtitle">ML model · Gradient Boosting + LSTM ensemble</div>
          </div>
          <div style={{display:"flex",gap:12,alignItems:"center"}}>
            <select className="input-field" style={{width:"auto",padding:"5px 10px",fontSize:12}}
              value={city} onChange={e => setCity(e.target.value)}>
              {CITIES.map(c => <option key={c.name}>{c.name}</option>)}
            </select>
            <div className="chart-tabs">
              {["hourly","weekly","seasonal"].map(t => (
                <button key={t} className={"chart-tab"+(tab===t?" active":"")} onClick={() => setTab(t)}>
                  {t.charAt(0).toUpperCase()+t.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {tab === "hourly" && (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={HOURLY}>
              <defs>
                <linearGradient id="demandGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#0066ff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#0066ff" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00d4ff" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
              <XAxis dataKey="h" tick={{fill:"#4a6080",fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"#4a6080",fontSize:11}} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip />}/>
              <Legend wrapperStyle={{fontSize:12,color:"#8a9ab0"}}/>
              <Area type="monotone" dataKey="demand"    name="Actual"    stroke="#0066ff" fill="url(#demandGrad)" strokeWidth={2}/>
              <Area type="monotone" dataKey="predicted" name="Predicted" stroke="#00d4ff" fill="url(#predGrad)"  strokeWidth={2} strokeDasharray="5 3"/>
            </AreaChart>
          </ResponsiveContainer>
        )}

        {tab === "weekly" && (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={WEEKLY}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f"/>
              <XAxis dataKey="day" tick={{fill:"#4a6080",fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"#4a6080",fontSize:11}} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip />}/>
              <Legend wrapperStyle={{fontSize:12,color:"#8a9ab0"}}/>
              <Bar dataKey="sessions" name="Sessions" fill="#0066ff" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        )}

        {tab === "seasonal" && (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={SEASONAL}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f"/>
              <XAxis dataKey="month" tick={{fill:"#4a6080",fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"#4a6080",fontSize:11}} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip />}/>
              <Legend wrapperStyle={{fontSize:12,color:"#8a9ab0"}}/>
              <Line type="monotone" dataKey="demand" name="Demand Index" stroke="#00d4ff" strokeWidth={2} dot={{fill:"#00d4ff",r:3}}/>
              <Line type="monotone" dataKey="growth" name="Growth %" stroke="#22c55e" strokeWidth={2} dot={{fill:"#22c55e",r:3}}/>
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,padding:"0 20px"}}>
        <div className="chart-section" style={{margin:0}}>
          <div className="chart-header" style={{marginBottom:14}}>
            <div className="chart-title">City Demand Summary</div>
          </div>
          {CITIES.map(c => (
            <div key={c.name} className="coverage-bar-wrap">
              <div className="coverage-bar-label">
                <span>{c.name}</span>
                <span>{c.peak} kW peak</span>
              </div>
              <div className="coverage-bar-track">
                <div className="coverage-bar-fill" style={{width: (c.peak/135*100)+"%"}} />
              </div>
            </div>
          ))}
        </div>

        <div className="chart-section" style={{margin:0}}>
          <div className="chart-header" style={{marginBottom:14}}>
            <div>
              <div className="chart-title">{city} — Live Stats</div>
              <div className="chart-subtitle">Real-time demand intelligence</div>
            </div>
          </div>
          {[
            ["Peak Load",       cityData.peak+" kW",    "#00d4ff"],
            ["Avg Load",        cityData.avg+" kW",     "#0066ff"],
            ["YoY Growth",      cityData.growth,        "#22c55e"],
            ["Active Stations", cityData.stations,      "#8b5cf6"],
            ["Coverage Gap",    cityData.gap+" stations","#f97316"],
          ].map(([label,val,color]) => (
            <div key={label} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #0f2040",fontSize:13}}>
              <span style={{color:"#8a9ab0"}}>{label}</span>
              <span style={{color,fontWeight:700}}>{val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
