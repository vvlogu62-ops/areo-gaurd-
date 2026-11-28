import { useEffect, useState, type ReactNode, type FormEvent } from 'react';
import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { AlertTriangle, Bell, Battery, ChevronRight, CircleGauge, ClipboardCheck, FileText, LayoutDashboard, Menu, Plane, Radio, Route as RouteIcon, Settings as SettingsIcon, Thermometer, Upload, X } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { MapContainer, TileLayer, Circle, CircleMarker, Polyline, Polygon, Popup, useMap } from 'react-leaflet';

const nav = [
  ['Overview','/',LayoutDashboard],['Live Monitoring','/live',Radio],['Mission Planning','/missions',RouteIcon],['AI Inspection','/ai',CircleGauge],['Temperature Monitoring','/temperature',Thermometer],['Alert Center','/alerts',AlertTriangle],['Inspection History','/history',ClipboardCheck],['Inspection Reports','/reports',FileText],['Drone Management','/drones',Plane],['Settings','/settings',SettingsIcon]
] as const;

type Mission = { id:number; name:string; asset:string; zone:string; type:string; description:string };

function formatDate(date:Date){
  const day=String(date.getDate()).padStart(2,'0');
  const month=String(date.getMonth()+1).padStart(2,'0');
  const year=String(date.getFullYear()).slice(-2);
  return `${day}/${month}/${year}`;
}

function Shell(){
  const [open,setOpen]=useState(false); const loc=useLocation(); const [now,setNow]=useState(new Date());
  useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(timer)},[]);
  const title=nav.find(item=>item[1]===loc.pathname)?.[0]??'Overview';
  return <div className="app-shell">
    <aside className={open?'sidebar open':'sidebar'}>
      <div className="brand"><div className="brand-mark"><Plane size={18}/></div><div><b>AeroGuard</b><small>INDUSTRIAL INSPECTION</small></div><button className="close" onClick={()=>setOpen(false)}><X/></button></div>
      <nav>{nav.map(([label,path,Icon])=><NavLink key={path} to={path} onClick={()=>setOpen(false)} className={({isActive})=>isActive?'nav-item active':'nav-item'}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
      <div className="operator"><div className="avatar">OP</div><div><b>Operator</b><small>System administrator</small></div></div>
    </aside>
    <main><header className="topbar"><button className="menu" onClick={()=>setOpen(true)}><Menu/></button><h1>{title}</h1><div className="top-actions"><div className="system"><span/>SIMULATION</div><button className="icon-btn"><Bell size={18}/></button><div className="date">{formatDate(now)}<b>{now.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</b></div></div></header>
      <div className="content"><Routes><Route path="/" element={<Overview/>}/><Route path="/live" element={<Live/>}/><Route path="/missions" element={<Missions/>}/><Route path="/ai" element={<AIInspection/>}/><Route path="/temperature" element={<Temperature/>}/><Route path="/alerts" element={<Alerts/>}/><Route path="/history" element={<History/>}/><Route path="/reports" element={<Reports/>}/><Route path="/drones" element={<Drones/>}/><Route path="/settings" element={<SettingsPage/>}/></Routes></div>
    </main>
  </div>
}

function CardView({title,action,children,className=''}:{title:string;action?:ReactNode;children:ReactNode;className?:string}){return <section className={`card ${className}`}><div className="card-head"><h2>{title}</h2>{action}</div>{children}</section>}
function Empty({text}:{text:string}){return <div className="empty"><div className="empty-icon"><ClipboardCheck/></div><b>{text}</b></div>}

const metrics=[['Total Drones','8','Demo fleet'],['Active Drones','3','Simulation status'],['Completed Missions','124','Demo records'],['AI Detections','1842','Demo records'],['Critical Alerts','6','Demo records'],['Average Battery','76%','Demo telemetry']] as const;
const activity=[{d:'Mon',v:12},{d:'Tue',v:18},{d:'Wed',v:14},{d:'Thu',v:24},{d:'Fri',v:21},{d:'Sat',v:16},{d:'Sun',v:29}];

function Metric({label,value,note,index}:{label:string;value:string;note:string;index:number}){const icons=[Plane,Radio,ClipboardCheck,CircleGauge,AlertTriangle,Battery];const Icon=icons[index];return <div className="metric"><div className="metric-top"><span>{label}</span><div className="metric-icon"><Icon size={17}/></div></div><strong>{value}</strong><small>{note}</small></div>}

function Overview(){const drones=[['AG-01','Connected','82%','Locked','LOITER'],['AG-02','Connected','64%','Locked','AUTO'],['AG-03','Standby','91%','Locked','STANDBY']];return <><div className="mode-banner"><Radio size={17}/><b>DEMO DASHBOARD</b><span>Displayed values are sample data, not live drone telemetry.</span></div><div className="metrics">{metrics.map((m,i)=><Metric key={m[0]} label={m[0]} value={m[1]} note={m[2]} index={i}/>)}</div>
<div className="overview-grid"><CardView title="Drone Status"><div className="table-wrap"><table><thead><tr><th>DRONE</th><th>STATUS</th><th>BATTERY</th><th>GPS</th><th>MODE</th></tr></thead><tbody>{drones.map(d=><tr key={d[0]}><td>{d[0]}</td><td><span className="status">{d[1]}</span></td><td>{d[2]}</td><td>{d[3]}</td><td>{d[4]}</td></tr>)}</tbody></table></div></CardView>
<CardView title="AI Detection Statistics"><div className="detect-list">{[['Cracks',342,'#ef4444'],['Corrosion',218,'#f59e0b'],['Broken Components',87,'#ec4899'],['Surface Abnormalities',155,'#06b6d4'],['Normal Conditions',1040,'#22c55e']].map(([name,value,color])=><div key={String(name)}><div><span>{name}</span><b>{value}</b></div><div className="bar-track"><i style={{width:`${Number(value)/11}%`,background:String(color)}}/></div></div>)}</div></CardView></div>
<div className="bottom-grid"><CardView title="Inspection Activity"><div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={activity}><CartesianGrid stroke="#26324a" vertical={false}/><XAxis dataKey="d"/><YAxis/><Tooltip/><Area type="monotone" dataKey="v" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2}/></AreaChart></ResponsiveContainer></div></CardView><CardView title="Recent Alerts"><div className="alerts-list">{[['Critical','Crack detected','AG-01 · Turbine Blade 3'],['High','Corrosion detected','AG-02 · Motor Housing'],['Medium','Low battery warning','AG-04 · 18% remaining']].map(a=><div className="alert-row" key={a[1]}><span className={`severity ${a[0].toLowerCase()}`}/><div><b>{a[1]}</b><small>{a[2]}</small></div></div>)}</div></CardView></div></>}

function RecenterMap({position}:{position:[number,number]}){
  const map=useMap();
  useEffect(()=>{map.setView(position,16,{animate:true})},[map,position]);
  return null;
}

function Live(){
  const dronePosition:[number,number]=[34.0522,-118.2437];
  const [livePosition,setLivePosition]=useState<[number,number]|null>(null);
  const [accuracy,setAccuracy]=useState<number|null>(null);
  const [locationStatus,setLocationStatus]=useState<'requesting'|'active'|'unavailable'>('requesting');
  const [locationError,setLocationError]=useState('Waiting for browser location permission');

  useEffect(()=>{
    if(!navigator.geolocation){setLocationStatus('unavailable');setLocationError('This browser does not support live location');return}
    const watchId=navigator.geolocation.watchPosition(
      position=>{setLivePosition([position.coords.latitude,position.coords.longitude]);setAccuracy(position.coords.accuracy);setLocationStatus('active');setLocationError('')},
      error=>{setLocationStatus('unavailable');setLocationError(error.code===1?'Location permission denied':error.message)},
      {enableHighAccuracy:true,maximumAge:1000,timeout:15000}
    );
    return()=>navigator.geolocation.clearWatch(watchId);
  },[]);

  const flightPath:[number,number][]=[[34.0508,-118.2480],[34.0514,-118.2465],[34.0522,-118.2437],[34.0531,-118.2415],[34.0540,-118.2398]];
  const waypoints:[number,number][]=[[34.0508,-118.2480],[34.0522,-118.2437],[34.0540,-118.2398]];
  const inspectionZone:[number,number][]=[[34.0498,-118.2468],[34.0505,-118.2408],[34.0548,-118.2390],[34.0552,-118.2448]];
  const detectionLocations:[number,number][]=[[34.0522,-118.2451],[34.0534,-118.2422],[34.0515,-118.2408]];
  const mapCenter=livePosition||dronePosition;

  function locateMe(){
    if(!navigator.geolocation){setLocationStatus('unavailable');setLocationError('This browser does not support live location');return}
    navigator.geolocation.getCurrentPosition(
      position=>{setLivePosition([position.coords.latitude,position.coords.longitude]);setAccuracy(position.coords.accuracy);setLocationStatus('active');setLocationError('')},
      error=>{setLocationStatus('unavailable');setLocationError(error.code===1?'Location permission denied':error.message)},
      {enableHighAccuracy:true,maximumAge:1000,timeout:15000}
    );
  }

  return <><div className="mode-banner"><Radio size={17}/><b>LIVE LOCATION</b><span>{locationStatus==='active'?'Using your browser GPS location':'Device location unavailable — simulated drone map remains visible'}</span></div>
    <div className="live-grid"><CardView title="Live Camera" className="camera-card"><div className="camera"><div className="camera-label">{livePosition?'DEVICE LOCATION VIEW':'SIMULATED CAMERA FEED'}</div><Plane size={54}/></div></CardView>
      <CardView title="Location Status"><div className="telemetry"><div><small>Source</small><b>{locationStatus==='active'?'Browser GPS':'Not available'}</b></div><div><small>Latitude</small><b>{livePosition?livePosition[0].toFixed(6):'—'}</b></div><div><small>Longitude</small><b>{livePosition?livePosition[1].toFixed(6):'—'}</b></div><div><small>Accuracy</small><b>{accuracy?`±${Math.round(accuracy)} m`:'—'}</b></div><div><small>Drone telemetry</small><b>Simulation</b></div><div><small>Status</small><b>{locationStatus}</b></div></div></CardView></div>
    <CardView title="Map & Flight Path" action={<button className="text-btn" onClick={locateMe}>Locate me</button>}><div className="map-placeholder"><MapContainer center={mapCenter} zoom={livePosition?16:14} scrollWheelZoom className="live-map">
      <RecenterMap position={mapCenter}/>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Polygon positions={inspectionZone} pathOptions={{color:'#06b6d4',fillColor:'#06b6d4',fillOpacity:.12,weight:2,dashArray:'6 6'}} />
      <Polyline positions={flightPath} pathOptions={{color:'#3b82f6',weight:4}} />
      {waypoints.map((point,index)=><CircleMarker key={index} center={point} radius={7} pathOptions={{color:'#22c55e',fillColor:'#22c55e',fillOpacity:1}}><Popup>Simulated waypoint {index+1}</Popup></CircleMarker>)}
      {detectionLocations.map((point,index)=><Circle key={`detection-${index}`} center={point} radius={18} pathOptions={{color:'#ef4444',fillColor:'#ef4444',fillOpacity:.35}}><Popup>Simulated detection location {index+1}</Popup></Circle>)}
      <CircleMarker center={dronePosition} radius={9} pathOptions={{color:'#60a5fa',fillColor:'#2563eb',fillOpacity:1}}><Popup><b>Simulated AeroGuard AG-01</b><br/>34.0522° N, 118.2437° W</Popup></CircleMarker>
      {livePosition&&<><CircleMarker center={livePosition} radius={8} pathOptions={{color:'#22c55e',fillColor:'#22c55e',fillOpacity:1}}><Popup><b>Live device location</b><br/>{livePosition[0].toFixed(6)}, {livePosition[1].toFixed(6)}</Popup></CircleMarker>{accuracy&&<Circle center={livePosition} radius={accuracy} pathOptions={{color:'#22c55e',fillColor:'#22c55e',fillOpacity:.12,weight:1}}/>}</>}
    </MapContainer><div className="map-coords">{livePosition?`LIVE DEVICE · ${livePosition[0].toFixed(6)}, ${livePosition[1].toFixed(6)}`:`LOCATION WAITING · ${locationError}`}</div></div></CardView></>}

function Missions(){const [missions,setMissions]=useState<Mission[]>(()=>{try{return JSON.parse(localStorage.getItem('ag-missions')||'[]')}catch{return[]}});const [name,setName]=useState('');const [asset,setAsset]=useState('Motor-04');const [zone,setZone]=useState('North turbine deck');const [type,setType]=useState('Visual / AI');const [description,setDescription]=useState('');function save(e:FormEvent){e.preventDefault();const item={id:Date.now(),name,asset,zone,type,description};const next=[...missions,item];setMissions(next);localStorage.setItem('ag-missions',JSON.stringify(next));setName('');setDescription('')}return <div className="page-grid"><CardView title="Create Mission"><form className="form" onSubmit={save}><label>Mission Name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Turbine inspection"/></label><label>Industrial Asset<select value={asset} onChange={e=>setAsset(e.target.value)}><option>Motor-04</option><option>Turbine-01</option><option>Storage Tank A</option></select></label><label>Inspection Zone<select value={zone} onChange={e=>setZone(e.target.value)}><option>North turbine deck</option><option>West cooling system</option></select></label><label>Inspection Type<select value={type} onChange={e=>setType(e.target.value)}><option>Visual / AI</option><option>Thermal</option><option>Structural</option></select></label><label>Description<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Mission description"/></label><button className="primary" type="submit">Save Mission</button></form></CardView><CardView title="Saved Mission Drafts">{missions.length?missions.map(m=><div className="alert-row" key={m.id}><div><b>{m.name}</b><small>{m.asset} · {m.zone} · {m.type}</small></div></div>):<Empty text="No saved mission drafts."/>}</CardView></div>}

function AIInspection(){const [file,setFile]=useState<File|null>(null);const [status,setStatus]=useState<'idle'|'loading'|'error'|'success'>('idle');const [result,setResult]=useState<unknown>(null);const [error,setError]=useState('');async function run(){if(!file){setError('Please select an inspection image.');setStatus('error');return}setStatus('loading');setError('');const form=new FormData();form.append('file',file);try{const base=localStorage.getItem('ag-ai-url')||import.meta.env.VITE_AI_API_URL||'http://localhost:8000';const response=await fetch(`${base}/detect`,{method:'POST',body:form});if(!response.ok)throw new Error(`AI service returned ${response.status}`);setResult(await response.json());setStatus('success')}catch(err){setError(err instanceof Error?err.message:'Could not connect to the AI service.');setStatus('error')}}return <><div className="mode-banner muted"><CircleGauge size={17}/><b>ACTUAL INFERENCE MODE</b><span>Results appear only after a successful AI service response.</span></div><div className="page-grid"><CardView title="Inspection Image"><label className="upload"><Upload/><b>Upload inspection image</b><small>PNG or JPG</small><input type="file" accept="image/png,image/jpeg" onChange={e=>{setFile(e.target.files?.[0]??null);setStatus('idle');setError('');setResult(null)}}/></label>{file&&<div className="file-name">{file.name}</div>}<button className="primary" onClick={run} disabled={status==='loading'}>{status==='loading'?'Analyzing...':'Run AI Detection'}</button></CardView><CardView title="Detection Results">{status==='idle'&&<Empty text="Upload an image and run AI detection."/>}{status==='loading'&&<div className="loading">Connecting to AI service...</div>}{status==='error'&&<div className="error-box">AI SERVICE UNAVAILABLE — {error}</div>}{status==='success'&&<pre className="result-json">{JSON.stringify(result,null,2)}</pre>}</CardView></div></>}

type TemperaturePoint={t:string;v:number};
type TemperatureReading={temperature:number|null;timestamp?:string;history?:TemperaturePoint[]};

function Temperature(){
  const [reading,setReading]=useState<TemperatureReading|null>(null);
  const [status,setStatus]=useState<'loading'|'live'|'error'>('loading');
  const [error,setError]=useState('');
  const threshold=Number(localStorage.getItem('ag-temperature-threshold')||'60');

  useEffect(()=>{
    let active=true;
    async function load(){
      const base=(localStorage.getItem('ag-backend-url')||import.meta.env.VITE_BACKEND_API_URL||'http://localhost:4000').replace(/\/$/,'');
      try{
        const response=await fetch(`${base}/api/temperature/latest`,{headers:{Accept:'application/json'}});
        if(!response.ok)throw new Error(`Temperature service returned ${response.status}`);
        const payload=await response.json() as TemperatureReading;
        if(!active)return;
        if(typeof payload.temperature!=='number'||!Number.isFinite(payload.temperature)){
          throw new Error('Temperature sensor returned no valid reading');
        }
        setReading(payload);
        setStatus('live');
        setError('');
      }catch(err){
        if(!active)return;
        setStatus('error');
        setError(err instanceof Error?err.message:'Could not connect to the temperature service.');
      }
    }
    load();
    const timer=setInterval(load,5000);
    return()=>{active=false;clearInterval(timer)};
  },[]);

  const data=reading?.history?.filter(point=>Number.isFinite(point.v))||[];
  const temperature=reading?.temperature;
  const highTemperature=typeof temperature==='number'&&temperature>=threshold;

  return <>
    <div className="mode-banner"><Thermometer size={17}/><b>{status==='live'?'LIVE SENSOR DATA':'TEMPERATURE SERVICE'}</b><span>{status==='live'?(reading?.timestamp?`Last reading: ${formatDate(new Date(reading.timestamp))} ${new Date(reading.timestamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}`:'Reading the temperature sensor now'):'No simulated temperature value is used.'}</span></div>
    <div className="temperature-grid">
      <CardView title="Motor-04">
        <div className="temperature">
          {status==='loading'&&<div className="loading">Connecting to the temperature sensor...</div>}
          {status==='error'&&<div className="error-box">TEMPERATURE UNAVAILABLE — {error}</div>}
          {status==='live'&&typeof temperature==='number'&&<>
            <div><span>Live temperature</span><strong>{temperature.toFixed(1)}°C</strong></div>
            <div className="threshold">Configured threshold <b>{threshold}°C</b></div>
            {highTemperature&&<span className="warning-pill">HIGH TEMPERATURE</span>}
          </>}
        </div>
      </CardView>
      <CardView title="Temperature History">
        {data.length?<div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid stroke="#26324a" vertical={false}/><XAxis dataKey="t"/><YAxis/><Tooltip/><Bar dataKey="v" fill="#f59e0b"/></BarChart></ResponsiveContainer></div>:<Empty text="No live temperature history available."/>}
      </CardView>
    </div>
  </>;
}

function Alerts(){const [filter,setFilter]=useState('All');const [rows,setRows]=useState([{id:1,severity:'Critical',type:'Crack Detected',equipment:'Turbine Blade 3',drone:'AG-01',status:'Open'},{id:2,severity:'High',type:'Corrosion Detected',equipment:'Motor Housing',drone:'AG-02',status:'Reviewed'},{id:3,severity:'Medium',type:'Low Battery',equipment:'Mobile Unit 4',drone:'AG-04',status:'Open'},{id:4,severity:'Low',type:'Mission Completed',equipment:'North Deck',drone:'AG-03',status:'Acknowledged'}]);const filtered=rows.filter(r=>filter==='All'||r.severity===filter);return <CardView title="Alert Center" action={<select className="filter" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select>}><div className="table-wrap"><table><thead><tr><th>SEVERITY</th><th>TYPE</th><th>EQUIPMENT</th><th>DRONE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td><span className={`severity-label ${r.severity.toLowerCase()}`}>{r.severity}</span></td><td>{r.type}</td><td>{r.equipment}</td><td>{r.drone}</td><td>{r.status}</td><td><button className="text-btn" disabled={r.status==='Acknowledged'} onClick={()=>setRows(prev=>prev.map(x=>x.id===r.id?{...x,status:'Acknowledged'}:x))}>{r.status==='Acknowledged'?'Acknowledged':'Acknowledge'}</button></td></tr>)}</tbody></table></div></CardView>}

function savedMissions(){try{return JSON.parse(localStorage.getItem('ag-missions')||'[]') as Mission[]}catch{return[]}}
function History(){const [missions]=useState<Mission[]>(savedMissions);return <CardView title="Inspection History">{missions.length?<div className="table-wrap"><table><thead><tr><th>MISSION</th><th>ASSET</th><th>ZONE</th><th>TYPE</th></tr></thead><tbody>{missions.map(m=><tr key={m.id}><td>{m.name}</td><td>{m.asset}</td><td>{m.zone}</td><td>{m.type}</td></tr>)}</tbody></table></div>:<Empty text="No saved mission records yet."/>}</CardView>}

function Reports(){const missions=savedMissions();function exportCSV(){if(!missions.length){alert('No mission records available to export.');return}const rows=[['Mission','Asset','Zone','Type'],...missions.map(m=>[m.name,m.asset,m.zone,m.type])];const csv=rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const link=document.createElement('a');link.href=url;link.download='aeroguard-inspection-report.csv';link.click();URL.revokeObjectURL(url)}return <div className="page-grid"><CardView title="Inspection Reports"><p>{missions.length} locally saved mission records available.</p></CardView><CardView title="Export Options"><button className="primary" onClick={exportCSV}>Export Mission Records as CSV</button><small className="helper">Exports saved mission drafts, not AI inspection results.</small></CardView></div>}

function Drones(){const [drones,setDrones]=useState(['AG-01']);function add(){const id=`AG-${String(drones.length+1).padStart(2,'0')}`;setDrones(prev=>prev.includes(id)?prev:[...prev,id])}return <><div className="toolbar"><h2>Fleet</h2><button className="primary" onClick={add}>Add Drone</button></div><CardView title="Registered Drones"><div className="table-wrap"><table><thead><tr><th>DRONE ID</th><th>NAME</th><th>FLIGHT CONTROLLER</th><th>COMMUNICATION</th><th>STATUS</th></tr></thead><tbody>{drones.map(id=><tr key={id}><td>{id}</td><td>AeroGuard {id}</td><td>Pixhawk · ArduPilot</td><td>Not connected</td><td><span className="status">Standby</span></td></tr>)}</tbody></table></div></CardView></>}

function SettingsPage(){const [backend,setBackend]=useState(()=>localStorage.getItem('ag-backend-url')||'http://localhost:4000');const [ai,setAi]=useState(()=>localStorage.getItem('ag-ai-url')||'http://localhost:8000');const [threshold,setThreshold]=useState(()=>localStorage.getItem('ag-temperature-threshold')||'60');function save(){localStorage.setItem('ag-backend-url',backend);localStorage.setItem('ag-ai-url',ai);localStorage.setItem('ag-temperature-threshold',threshold);alert('Settings saved in this browser.')}return <CardView title="System Settings"><div className="settings"><label>Backend API URL<input value={backend} onChange={e=>setBackend(e.target.value)}/></label><label>AI Service URL<input value={ai} onChange={e=>setAi(e.target.value)}/></label><label>Temperature Threshold (°C)<input type="number" value={threshold} onChange={e=>setThreshold(e.target.value)}/></label><button className="primary" onClick={save}>Save Settings</button></div></CardView>}

export default Shell;
