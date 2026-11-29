import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Compass, MapPin, Plus, Search } from 'lucide-react';
import { currency, dateLabel, destinationImage, tripRange } from './utils.js';

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}

export function StatCard({ label, value, note, icon: Icon, tone = 'teal', trend }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20} /></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{trend && <span className={trend === 'up' ? 'positive' : 'negative'}>{trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}</span>}{note}</div></article>;
}

export function EmptyState({ icon: Icon = Compass, title, message, action }) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={28} /></div><h3>{title}</h3><p>{message}</p>{action}</div>;
}

export function TripCard({ trip, onEdit, onDelete }) {
  const nextStop = trip.destinations?.[0]?.name || trip.destination;
  return <article className="trip-card">
    <Link className="trip-image-wrap" to={`/trips/${trip._id}`}><img src={destinationImage(nextStop, 850)} alt={nextStop} /><span className="trip-status">{trip.status || 'upcoming'}</span><button aria-label={`View ${trip.name}`} className="image-arrow"><ArrowUpRight size={18} /></button></Link>
    <div className="trip-card-body"><div className="trip-destination"><MapPin size={14} />{trip.destination}</div><Link className="trip-name" to={`/trips/${trip._id}`}>{trip.name}</Link><div className="trip-card-meta"><span>{tripRange(trip)}</span><span className="trip-budget">{currency(trip.budget)}</span></div>
      {trip.destinations?.length > 0 && <div className="trip-dest-pills">{trip.destinations.slice(0, 3).map((destination) => <span key={destination._id || destination.name}>{destination.name}</span>)}</div>}
      {(onEdit || onDelete) && <div className="trip-card-actions">{onEdit && <button className="text-button" onClick={() => onEdit(trip)}>Edit</button>}{onDelete && <button className="text-button danger-text" onClick={() => onDelete(trip)}>Delete</button>}<Link className="text-button" to={`/trips/${trip._id}`}>View trip <ArrowUpRight size={14} /></Link></div>}
    </div>
  </article>;
}

export function SearchBox({ value, onChange, placeholder = 'Search anything...' }) {
  return <div className="search-box"><Search size={16} /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /><kbd>⌘ K</kbd></div>;
}

export function PrimaryButton({ children, onClick, type = 'button', icon: Icon = Plus, disabled = false, className = '' }) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`primary-button ${className}`}><Icon size={17} />{children}</button>;
}

export function Modal({ title, subtitle, onClose, children, wide = false }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={onClose} aria-label="Close">×</button><div className="eyebrow">YOUR NEXT CHAPTER</div><h2 id="modal-title">{title}</h2>{subtitle && <p className="modal-subtitle">{subtitle}</p>}{children}</section></div>;
}

export function TripForm({ initial = {}, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState({ name: initial.name || '', destination: initial.destination || '', startDate: initial.startDate?.slice(0, 10) || '', endDate: initial.endDate?.slice(0, 10) || '', budget: initial.budget ?? '', description: initial.description || '' });
  const [validation, setValidation] = useState('');
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  async function submit(event) {
    event.preventDefault();
    if (new Date(form.endDate) < new Date(form.startDate)) { setValidation('Your return date should be after your departure date.'); return; }
    if (!form.name.trim() || !form.destination.trim() || Number(form.budget) < 0) { setValidation('Add a trip name, destination, and a valid budget.'); return; }
    setValidation('');
    await onSubmit({ ...form, budget: Number(form.budget) });
  }
  return <Modal title={initial._id ? 'Edit your trip' : 'Where to next?'} subtitle="Give your next adventure a few details to get started." onClose={onCancel}>
    <form className="form-grid" onSubmit={submit}>
      <label className="field full">Trip name<input name="name" value={form.name} onChange={change} placeholder="A week in Lisbon" required maxLength={100} /></label>
      <label className="field full">Main destination<input name="destination" value={form.destination} onChange={change} placeholder="Lisbon, Portugal" required maxLength={100} /></label>
      <label className="field">Start date<input name="startDate" type="date" value={form.startDate} onChange={change} required /></label>
      <label className="field">End date<input name="endDate" type="date" value={form.endDate} onChange={change} min={form.startDate} required /></label>
      <label className="field full">Total trip budget <span className="field-hint">USD</span><input name="budget" type="number" min="0" step="1" value={form.budget} onChange={change} placeholder="2500" required /></label>
      <label className="field full">A little about this trip<textarea name="description" value={form.description} onChange={change} rows="3" maxLength="1000" placeholder="What are you most excited about?" /></label>
      {validation && <div className="form-error full">{validation}</div>}
      <div className="form-footer full"><button className="secondary-button" type="button" onClick={onCancel}>Cancel</button><button className="primary-button" type="submit" disabled={saving}>{saving ? 'Saving...' : initial._id ? 'Save changes' : 'Create my trip'}</button></div>
    </form>
  </Modal>;
}
