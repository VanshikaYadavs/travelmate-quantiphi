export const currency = (amount = 0) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(amount) || 0);

export function dateLabel(date, options = { month: 'short', day: 'numeric' }) {
  if (!date) return 'Date to be decided';
  return new Date(`${String(date).slice(0, 10)}T12:00:00`).toLocaleDateString('en-US', options);
}

export function tripRange(trip) {
  if (!trip?.startDate) return 'Dates to be decided';
  return `${dateLabel(trip.startDate)} — ${dateLabel(trip.endDate)}`;
}

export function daysUntil(date) {
  return Math.ceil((new Date(`${String(date).slice(0, 10)}T00:00:00`) - new Date(new Date().toDateString())) / 86400000);
}

export const destinationImages = {
  Kyoto: 'photo-1493976040374-85c8e12f0c0e',
  Lisbon: 'photo-1555881400-74d7acaacd8b',
  'New York': 'photo-1518391846015-55a9cc003b25',
  Copenhagen: 'photo-1513622470522-26c3c8a854bc',
  default: 'photo-1470770841072-f978cf4d019e',
};

export function destinationImage(name, width = 900) {
  const key = Object.keys(destinationImages).find((candidate) => name?.toLowerCase().includes(candidate.toLowerCase()));
  return `https://images.unsplash.com/${destinationImages[key || 'default']}?auto=format&fit=crop&w=${width}&q=85`;
}
