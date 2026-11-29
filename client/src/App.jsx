import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, CalendarDays, Check, ChevronDown, CircleAlert, Compass, FileText,
  MapPin, MoreHorizontal, Plus, Search, Sparkles, Trash2, Upload, Wallet, X,
} from 'lucide-react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from './api.js';
import { useApp } from './state.jsx';
import { EmptyState, PageHeading, PrimaryButton, StatCard, TripCard, TripForm } from './components.jsx';
import { currency, dateLabel, destinationImage, tripRange } from './utils.js';

const kyotoPlaces = [
  { day: '2027-04-12', time: '3:00 PM', activity: 'Check in at Ace Hotel Kyoto', placeName: 'Ace Hotel Kyoto, Shimogyo Ward', address: 'Shimogyo Ward, Kyoto, Japan', latitude: 35.0027, longitude: 135.767, rating: 4.5, estimatedCost: 420, actualCost: 420, note: 'Central base for the first four nights' },
  { day: '2027-04-13', time: '12:00 PM', activity: 'Nishiki Market walking tour', placeName: 'Nishiki Market, Central Kyoto', address: 'Nakagyo Ward, Kyoto, Japan', latitude: 35.005, longitude: 135.7649, rating: 4.6, estimatedCost: 68, actualCost: 54, note: 'Arrive before the lunch crowd' },
  { day: '2027-04-14', time: '7:30 AM', activity: 'Fushimi Inari early hike', placeName: 'Fushimi Inari Taisha, Fushimi Ward', address: '68 Fukakusa Yabunouchicho, Kyoto', latitude: 34.9671, longitude: 135.7727, rating: 4.8, estimatedCost: 24, actualCost: 18, note: 'Bring rain layers' },
];

function AppShell() {
  const { refresh, error } = useApp();
  const [message, setMessage] = useState('');
  return <div className="app-shell">
    <header className="topbar">
      <Link to="/" className="brand"><span className="brand-mark">T</span><span>travelmate<span className="brand-period">.</span></span></Link>
      <nav className="main-nav" aria-label="Main navigation">
        <NavLink end to="/">Overview</NavLink><NavLink to="/trips">My trips</NavLink><NavLink to="/documents">Documents</NavLink><NavLink to="/assistant">Travel assistant</NavLink>
      </nav>
      <div className="topbar-actions"><span className="demo-label"><span />Demo workspace</span><button className="avatar" aria-label="Vanshika profile">VS</button></div>
    </header>
    {(error || message) && <div className={`notice ${error ? 'notice-error' : ''}`} role="status"><CircleAlert size={16} />{error || message}{message && <button onClick={() => setMessage('')} aria-label="Dismiss"><X size={15} /></button>}{error && <button onClick={refresh}>Retry</button>}</div>}
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/trips" element={<Trips />} />
      <Route path="/trips/:tripId" element={<TripDetail />} />
      <Route path="/documents" element={<Documents />} />
      <Route path="/assistant" element={<Assistant />} />
      <Route path="*" element={<main className="page-wrap"><EmptyState icon={Compass} title="This page wandered off" message="Let's get you back to your trips." action={<Link className="button-primary" to="/">Go to overview</Link>} /></main>} />
    </Routes>
    <footer className="app-footer"><span>Travel, thoughtfully planned.</span><span>Made for the journey <Compass size={14} /></span></footer>
  </div>;
}

function Dashboard() {
  const { trips, dashboard, loading, refresh } = useApp();
  const navigate = useNavigate();
  const nextTrip = [...trips].sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0];
  const totals = dashboard?.budget || {};
  return <main className="page-wrap">
    <div className="welcome-row"><div><p className="eyebrow">YOUR TRAVEL JOURNAL</p><h1>Good morning, Vanshika</h1><p className="page-subtitle">A little inspiration for wherever you're headed.</p></div><Link className="button-primary" to="/trips"><Plus size={17} /> Plan a trip</Link></div>
    {loading ? <LoadingBlock /> : <>
      {nextTrip && <section className="welcome-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(17,52,47,.88), rgba(17,52,47,.2)), url("${destinationImage(nextTrip.destination, 1500)}")` }}>
        <div><p className="hero-eyebrow"><CalendarDays size={15} /> UP NEXT{nextTrip.startDate ? ` · ${Math.max(0, Math.ceil((new Date(nextTrip.startDate) - new Date()) / 86400000))} DAYS` : ''}</p><h2>{nextTrip.name}</h2><p>{tripRange(nextTrip)} <span>·</span> {nextTrip.destination}</p><Link className="button-light" to={`/trips/${nextTrip._id}`}>Open itinerary <ArrowRight size={16} /></Link></div>
      </section>}
      <section className="stats-grid">
        <StatCard label="Trips planned" value={dashboard?.trips?.length ?? trips.length} note={`${trips.filter((trip) => trip.status === 'Confirmed').length} confirmed`} icon={Compass} />
        <StatCard label="Trip budgets" value={currency(totals.planned ?? trips.reduce((sum, trip) => sum + Number(trip.budget || 0), 0))} note={`${currency(totals.remaining ?? 0)} available to spend`} icon={Wallet} tone="peach" />
        <StatCard label="Days until next trip" value={nextTrip?.startDate ? Math.max(0, Math.ceil((new Date(nextTrip.startDate) - new Date()) / 86400000)) : '—'} note={nextTrip?.destination || 'Add your first trip'} icon={CalendarDays} tone="blue" />
      </section>
      <div className="section-heading"><div><p className="eyebrow">YOUR COLLECTION</p><h2>Trips on the horizon</h2></div><Link className="text-link" to="/trips">All trips <ArrowRight size={15} /></Link></div>
      {trips.length ? <div className="trip-grid">{trips.slice(0, 3).map((trip) => <TripCard key={trip._id} trip={trip} />)}</div> : <EmptyState icon={Compass} title="Your next story starts here" message="Create a trip to start collecting places, plans, and memories." action={<PrimaryButton onClick={() => navigate('/trips')}>Plan a trip</PrimaryButton>} />}
    </>}
  </main>;
}

function Trips() {
  const { trips, loading, refresh } = useApp();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const visibleTrips = trips.filter((trip) => `${trip.name} ${trip.destination}`.toLowerCase().includes(query.toLowerCase()));
  async function saveTrip(payload) {
    setSaving(true); setError('');
    try {
      if (editing?._id) await api.patch(`/trips/${editing._id}`, payload);
      else await api.post('/trips', payload);
      await refresh(); setShowForm(false); setEditing(null);
    } catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  }
  async function deleteTrip(trip) {
    if (!window.confirm(`Delete "${trip.name}" and its itinerary? This cannot be undone.`)) return;
    try { await api.delete(`/trips/${trip._id}`); await refresh(); }
    catch (requestError) { setError(requestError.message); }
  }
  return <main className="page-wrap">
    <PageHeading eyebrow="YOUR TRAVEL" title="Trips" description="Plan, organize, and revisit every journey." action={<PrimaryButton onClick={() => { setEditing(null); setShowForm(true); }}>Create trip</PrimaryButton>} />
    {error && <InlineError message={error} />}
    <div className="toolbar"><label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search trips or destinations" /></label><span className="result-count">{visibleTrips.length} {visibleTrips.length === 1 ? 'trip' : 'trips'}</span></div>
    {loading ? <LoadingBlock /> : visibleTrips.length ? <div className="trip-grid">{visibleTrips.map((trip) => <TripCard key={trip._id} trip={trip} onEdit={(item) => { setEditing(item); setShowForm(true); }} onDelete={deleteTrip} />)}</div> : <EmptyState icon={Compass} title={query ? 'No matching trips' : 'No trips yet'} message={query ? 'Try a different search.' : 'Create a trip and make room for a little wonder.'} action={!query && <PrimaryButton onClick={() => setShowForm(true)}>Create a trip</PrimaryButton>} />}
    {showForm && <TripForm initial={editing || {}} onSubmit={saveTrip} onCancel={() => { setShowForm(false); setEditing(null); }} saving={saving} />}
  </main>;
}

function TripDetail() {
  const { tripId } = useParams();
  const { refresh } = useApp();
  const [trip, setTrip] = useState(null);
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showActivity, setShowActivity] = useState(false);
  const [editing, setEditing] = useState(null);
  const [tab, setTab] = useState('Itinerary');
  const [searchText, setSearchText] = useState('');
  async function loadTrip() {
    setLoading(true); setError('');
    try {
      const [tripData, budgetData] = await Promise.all([api.get(`/trips/${tripId}`), api.get(`/trips/${tripId}/budget`)]);
      setTrip(tripData); setBudget(budgetData);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadTrip(); }, [tripId]);
  async function saveActivity(payload) {
    try {
      if (editing?._id) await api.patch(`/trips/${tripId}/itinerary/${editing._id}`, payload);
      else await api.post(`/trips/${tripId}/itinerary`, payload);
      setShowActivity(false); setEditing(null); await loadTrip(); await refresh();
    } catch (requestError) { setError(requestError.message); }
  }
  async function deleteActivity(item) {
    if (!window.confirm(`Remove "${item.activity}" from this itinerary?`)) return;
    try { await api.delete(`/trips/${tripId}/itinerary/${item._id}`); await loadTrip(); await refresh(); }
    catch (requestError) { setError(requestError.message); }
  }
  async function searchPlaces(event) {
    event.preventDefault();
    try {
      const results = await api.get('/places/search', { params: { query: searchText } });
      if (results[0]) {
        await api.post(`/trips/${tripId}/itinerary`, { day: trip.startDate, time: '10:00 AM', activity: `Visit ${results[0].name}`, placeId: results[0].placeId, placeName: results[0].name, address: results[0].address, latitude: results[0].latitude, longitude: results[0].longitude, rating: results[0].rating || 0, estimatedCost: 0, actualCost: 0 });
        await loadTrip();
      }
    } catch (requestError) { setError(requestError.message); }
  }
  const entries = useMemo(() => [...(trip?.itinerary || [])].sort((a, b) => `${a.day} ${a.time}`.localeCompare(`${b.day} ${b.time}`)), [trip]);
  const destinations = trip?.destinations?.length ? trip.destinations : [{ name: trip?.destination, address: trip?.destination }];
  const pins = entries.filter((entry) => Number.isFinite(Number(entry.latitude)) && Number.isFinite(Number(entry.longitude)));
  if (loading) return <main className="page-wrap"><LoadingBlock /></main>;
  if (error && !trip) return <main className="page-wrap"><InlineError message={error} onRetry={loadTrip} /><Link to="/trips" className="text-link"><ArrowLeft size={15} /> Back to trips</Link></main>;
  if (!trip) return null;
  const progress = budget?.utilizationPercent ?? budget?.progressPercent ?? 0;
  return <main className="page-wrap">
    <Link to="/trips" className="back-link"><ArrowLeft size={15} /> All trips</Link>
    <PageHeading eyebrow={`${trip.status || 'Planning'} · ${trip.destination}`} title={trip.name} description={`${tripRange(trip)} · ${trip.travelers || 2} travelers`} action={<Link className="button-outline" to="/documents"><FileText size={16} /> Documents</Link>} />
    {error && <InlineError message={error} onRetry={loadTrip} />}
    <div className="detail-tabs" role="tablist">{['Itinerary', 'Map & places', 'Budget'].map((name) => <button key={name} className={tab === name ? 'active' : ''} onClick={() => setTab(name)} role="tab">{name}</button>)}</div>
    {tab === 'Itinerary' && <div className="detail-layout">
      <aside className="trip-overview card"><img className="overview-image" src={destinationImage(trip.destination, 750)} alt={trip.destination} /><p className="eyebrow">TRIP OVERVIEW</p><h3>{trip.destination}</h3><p className="muted">{trip.description || 'A new journey, ready to take shape.'}</p><div className="overview-row"><span>Trip budget</span><b>{currency(trip.budget)}</b></div><div className="overview-row"><span>Estimated spend</span><b>{currency(budget?.estimatedTotal)}</b></div><div className="overview-row"><span>Actual spend</span><b>{currency(budget?.actualTotal)}</b></div><div className="budget-track"><span style={{ width: `${Math.min(100, progress)}%` }} /></div><small>{Math.round(progress)}% of trip budget used</small>
        <div className="destination-list"><p className="eyebrow">DESTINATIONS</p>{destinations.map((destination, index) => <article className="destination-row" key={destination._id || `${destination.name}-${index}`}><MapPin size={16} /><div><b>{destination.name}</b><small>{destination.address || trip.destination}{destination.rating ? ` · ★ ${destination.rating}` : ''}</small>{destination.note && <small className="muted">{destination.note}</small>}</div></article>)}</div>
      </aside>
      <section className="itinerary-section"><div className="section-heading compact"><div><p className="eyebrow">THE PLAN</p><h2>Day by day</h2></div><PrimaryButton onClick={() => { setEditing(null); setShowActivity(true); }}>Add activity</PrimaryButton></div>
        <form className="place-search" onSubmit={searchPlaces}><MapPin size={16} /><input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Find a place to add to your itinerary" /><button aria-label="Search places"><Search size={16} /></button></form>
        {entries.length ? <div className="timeline">{entries.map((item) => <article className="timeline-item" key={item._id}><div className="timeline-marker" /><div className="timeline-date">{dateLabel(item.day, { weekday: 'short', month: 'short', day: 'numeric' })}<span>{item.time || 'Time TBD'}</span></div><div className="timeline-card card"><div className="activity-title"><div><h3>{item.activity}</h3><p><MapPin size={14} />{item.placeName || item.address || trip.destination}{item.rating ? <span className="rating">★ {item.rating}</span> : null}</p></div><div className="item-actions"><button title="Edit activity" onClick={() => { setEditing(item); setShowActivity(true); }}>Edit</button><button title="Delete activity" onClick={() => deleteActivity(item)}><Trash2 size={15} /></button></div></div>{item.note && <p className="activity-note">“{item.note}”</p>}<div className="activity-costs"><span>Estimated <b>{currency(item.estimatedCost)}</b></span><span>Actual <b>{currency(item.actualCost)}</b></span><a href={item.latitude && item.longitude ? `https://www.openstreetmap.org/?mlat=${item.latitude}&mlon=${item.longitude}#map=16/${item.latitude}/${item.longitude}` : '#'} target="_blank" rel="noreferrer">Map <ArrowRight size={13} /></a></div></div></article>)}</div> : <EmptyState icon={CalendarDays} title="Your itinerary is a blank page" message="Add the first activity to start building your trip." action={<PrimaryButton onClick={() => setShowActivity(true)}>Add activity</PrimaryButton>} />}
      </section>
    </div>}
    {tab === 'Map & places' && <section className="map-panel card"><div className="section-heading compact"><div><p className="eyebrow">EXPLORE THE AREA</p><h2>Places on your map</h2></div><span className="map-provider">OpenStreetMap</span></div><MapView points={pins} fallback={trip.destination} />{pins.length === 0 && <p className="muted map-hint">Add activities with location coordinates to see them pinned on your map. Search places above in the itinerary tab.</p>}</section>}
    {tab === 'Budget' && <BudgetPanel trip={trip} budget={budget} entries={entries} />}
    {showActivity && <ActivityForm initial={editing || {}} trip={trip} onClose={() => { setShowActivity(false); setEditing(null); }} onSubmit={saveActivity} />}
  </main>;
}

function MapView({ points, fallback }) {
  const center = points.length ? [Number(points[0].latitude), Number(points[0].longitude)] : cityCoordinates(fallback);
  return <div className="map-frame"><MapContainer center={center} zoom={points.length ? 12 : 11} scrollWheelZoom={false} key={center.join(',')}><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />{points.map((point) => <Marker key={point._id} position={[Number(point.latitude), Number(point.longitude)]} icon={markerIcon}><Popup><b>{point.activity}</b><br />{point.placeName || point.address}</Popup></Marker>)}</MapContainer></div>;
}

function cityCoordinates(destination = '') {
  const city = destination.toLowerCase();
  if (city.includes('kyoto')) return [35.0116, 135.7681];
  if (city.includes('lisbon')) return [38.7223, -9.1393];
  if (city.includes('copenhagen')) return [55.6761, 12.5683];
  return [20, 0];
}

const markerIcon = new L.Icon({ iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png', iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png', shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png', iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41] });

function BudgetPanel({ trip, budget, entries }) {
  const estimated = Number(budget?.estimatedTotal || 0);
  const actual = Number(budget?.actualTotal || 0);
  return <section className="budget-view"><div className="budget-summary card"><p className="eyebrow">BUDGET TRACKER</p><h2>{currency(trip.budget)} <span>total budget</span></h2><div className="budget-track large"><span style={{ width: `${Math.min(100, budget?.utilizationPercent || 0)}%` }} /></div><div className="budget-summary-grid"><div><small>Estimated</small><b>{currency(estimated)}</b></div><div><small>Actual</small><b>{currency(actual)}</b></div><div><small>Remaining</small><b>{currency(budget?.remaining)}</b></div><div><small>Utilization</small><b>{Math.round(budget?.utilizationPercent || 0)}%</b></div></div></div><div className="card cost-table"><h3>Activity breakdown</h3>{entries.length ? entries.map((item) => <div className="cost-row" key={item._id}><span>{item.activity}</span><b>{currency(item.estimatedCost)}</b><b>{currency(item.actualCost)}</b></div>) : <p className="muted">Add activities to start tracking costs.</p>}<div className="cost-row cost-total"><span>Total</span><b>{currency(estimated)}</b><b>{currency(actual)}</b></div></div></section>;
}

function ActivityForm({ initial, trip, onClose, onSubmit }) {
  const [form, setForm] = useState({ day: initial.day?.slice(0, 10) || trip.startDate?.slice(0, 10) || '', time: initial.time || '10:00 AM', activity: initial.activity || '', placeName: initial.placeName || '', address: initial.address || '', latitude: initial.latitude ?? '', longitude: initial.longitude ?? '', rating: initial.rating ?? '', estimatedCost: initial.estimatedCost ?? 0, actualCost: initial.actualCost ?? 0, note: initial.note || '' });
  const [error, setError] = useState('');
  function change(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }
  async function submit(event) {
    event.preventDefault();
    if (!form.activity.trim()) { setError('Add an activity name.'); return; }
    if (Number(form.estimatedCost) < 0 || Number(form.actualCost) < 0) { setError('Costs cannot be negative.'); return; }
    await onSubmit({ ...form, estimatedCost: Number(form.estimatedCost), actualCost: Number(form.actualCost), latitude: form.latitude === '' ? undefined : Number(form.latitude), longitude: form.longitude === '' ? undefined : Number(form.longitude), rating: form.rating === '' ? undefined : Number(form.rating) });
  }
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="modal modal-wide" role="dialog" aria-modal="true" aria-labelledby="activity-title"><button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button><p className="eyebrow">TRIP ITINERARY</p><h2 id="activity-title">{initial._id ? 'Edit activity' : 'Add an activity'}</h2><form className="form-grid" onSubmit={submit}><label className="field full">Activity<input name="activity" value={form.activity} onChange={change} maxLength="160" required placeholder="Visit Fushimi Inari Shrine" /></label><label className="field">Date<input name="day" type="date" value={form.day} onChange={change} required /></label><label className="field">Time<input name="time" value={form.time} onChange={change} placeholder="10:00 AM" /></label><label className="field full">Place<input name="placeName" value={form.placeName} onChange={change} placeholder="Place name or landmark" /></label><label className="field">Latitude<input name="latitude" type="number" step="any" value={form.latitude} onChange={change} /></label><label className="field">Longitude<input name="longitude" type="number" step="any" value={form.longitude} onChange={change} /></label><label className="field">Estimated cost<input name="estimatedCost" type="number" min="0" step="0.01" value={form.estimatedCost} onChange={change} required /></label><label className="field">Actual cost<input name="actualCost" type="number" min="0" step="0.01" value={form.actualCost} onChange={change} /></label><label className="field full">Note<textarea name="note" rows="2" value={form.note} onChange={change} /></label>{error && <div className="form-error full">{error}</div>}<div className="form-footer full"><button type="button" className="button-outline" onClick={onClose}>Cancel</button><button className="button-primary"><Check size={16} /> Save activity</button></div></form></section></div>;
}

function Documents() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { trips } = useApp();
  async function load() {
    setLoading(true); setError('');
    try { setDocuments(await api.get('/documents')); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file); formData.append('tripId', trips[0]?._id || ''); formData.append('category', 'Travel');
    try { await api.post('/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } }); await load(); }
    catch (requestError) { setError(requestError.message); }
    finally { event.target.value = ''; }
  }
  async function remove(document) {
    if (!window.confirm(`Delete "${document.name}"?`)) return;
    try { await api.delete(`/documents/${document._id}`); await load(); }
    catch (requestError) { setError(requestError.message); }
  }
  return <main className="page-wrap"><PageHeading eyebrow="TRAVEL RECORD" title="Documents" description="Reservations and travel papers, all in one place." action={<label className="button-primary upload-button"><Upload size={16} /> Upload document<input type="file" onChange={upload} accept=".pdf,.png,.jpg,.jpeg,.webp" /></label>} />{error && <InlineError message={error} onRetry={load} />}{loading ? <LoadingBlock /> : documents.length ? <div className="documents-grid">{documents.map((doc) => <article className="document-card card" key={doc._id}><div className="document-icon"><FileText size={22} /></div><div className="document-info"><p className="eyebrow">{doc.category || 'TRAVEL DOCUMENT'}</p><h3>{doc.name}</h3><p>{doc.tripName || trips.find((trip) => trip._id === doc.tripId)?.name || 'Trip document'}</p><small>Uploaded {dateLabel(doc.createdAt || doc.uploadedAt)}</small></div><a className="button-outline" href={doc.url} target="_blank" rel="noreferrer">Open</a><button className="icon-button danger" onClick={() => remove(doc)} aria-label={`Delete ${doc.name}`}><Trash2 size={16} /></button></article>)}</div> : <EmptyState icon={FileText} title="No documents uploaded" message="Keep tickets, confirmations, and travel papers together." action={<label className="button-primary upload-button"><Upload size={16} /> Choose a file<input type="file" onChange={upload} /></label>} />}</main>;
}

function Assistant() {
  const { trips } = useApp();
  const [tripId, setTripId] = useState('');
  const [prompt, setPrompt] = useState('Plan a relaxed Kyoto itinerary for two under $4,000');
  const [interests, setInterests] = useState('culture, food, walking');
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState(800);
  const [result, setResult] = useState(null);
  const [checklist, setChecklist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (!tripId && trips[0]) setTripId(trips[0]._id); }, [trips, tripId]);
  async function generate(kind) {
    setLoading(true); setError('');
    try {
      const endpoint = kind === 'itinerary' ? '/assistant/itinerary' : '/assistant/packing-checklist';
      const payload = kind === 'itinerary' ? { tripId, preferences: prompt, destination: trips.find((trip) => trip._id === tripId)?.destination, days: Number(days), budget: Number(budget), interests } : { tripId, preferences: interests };
      const data = await api.post(endpoint, payload);
      if (kind === 'itinerary') setResult(data);
      else setChecklist(data.checklist || []);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }
  return <main className="page-wrap"><PageHeading eyebrow="TRIP COPILOT" title="TravelMate Assistant" description="Turn your travel plans into thoughtful, practical ideas." />
    {error && <InlineError message={error} />}
    <div className="assistant-layout"><section className="card assistant-form"><p className="eyebrow">MAKE A PLAN</p><h2>Where should we begin?</h2><p className="muted">Tell us how you like to travel. Gemini is optional; demo mode uses a useful built-in planner.</p><label className="field">Trip<select value={tripId} onChange={(event) => setTripId(event.target.value)}><option value="">Choose a trip</option>{trips.map((trip) => <option key={trip._id} value={trip._id}>{trip.name}</option>)}</select></label><label className="field">Your prompt<textarea rows="3" value={prompt} onChange={(event) => setPrompt(event.target.value)} /></label><div className="form-grid"><label className="field">Days<input type="number" min="1" max="14" value={days} onChange={(event) => setDays(event.target.value)} /></label><label className="field">Daily budget (USD)<input type="number" min="0" value={budget} onChange={(event) => setBudget(event.target.value)} /></label></div><label className="field">Interests<input value={interests} onChange={(event) => setInterests(event.target.value)} /></label><button className="button-primary full-button" disabled={loading} onClick={() => generate('itinerary')}><Sparkles size={16} />{loading ? 'Thinking...' : 'Generate itinerary'}</button><button className="button-outline full-button" disabled={loading} onClick={() => generate('packing')}><Check size={16} /> Build packing checklist</button></section>
      <section className="assistant-results">{result ? <article className="card suggestion-card"><div className="result-label"><Sparkles size={16} /> YOUR SUGGESTED ROUTE</div><h2>{result.title || 'A balanced travel rhythm'}</h2><p className="muted">{result.summary || 'A few ideas to get you started.'}</p>{result.suggestions?.map((suggestion, index) => <div className="suggestion-row" key={`${suggestion.activity}-${index}`}><span className="day-index">0{index + 1}</span><div><b>{suggestion.activity || suggestion.name}</b><small>{suggestion.description || suggestion.time || ''}</small></div><strong>{currency(suggestion.estimatedCost ?? suggestion.cost ?? 0)}</strong></div>)}<div className="assistant-total"><span>Estimated total</span><b>{currency(result.estimatedCosts?.total ?? result.estimatedTotal ?? result.suggestions?.reduce((sum, item) => sum + Number(item.estimatedCost || item.cost || 0), 0))}</b></div></article> : <article className="assistant-empty"><div className="assistant-orbit"><Sparkles size={27} /></div><p className="eyebrow">YOUR NEXT IDEA</p><h2>A good trip starts with a good question.</h2><p>Generate a day-by-day itinerary or a destination-aware packing checklist.</p></article>}
        {checklist.length > 0 && <article className="card checklist-card"><p className="eyebrow">PACKING CHECKLIST</p><h2>Little things worth bringing</h2>{checklist.map((item, index) => <label key={`${item}-${index}`}><input type="checkbox" />{typeof item === 'string' ? item : item.item || item.name}</label>)}</article>}
        <button className="text-link sample-suggestion" onClick={() => { setPrompt('A relaxed Kyoto itinerary for two under $4,000'); setTripId(trips.find((trip) => /kyoto/i.test(trip.destination))?._id || tripId); }}>Try the Kyoto example <ArrowRight size={14} /></button>
      </section></div>
  </main>;
}

function InlineError({ message, onRetry }) { return <div className="inline-error" role="alert"><CircleAlert size={17} /><span>{message}</span>{onRetry && <button onClick={onRetry}>Retry</button>}</div>; }
function LoadingBlock() { return <div className="loading-block" role="status"><span className="spinner" /> Loading your travel plans…</div>; }

export default AppShell;
