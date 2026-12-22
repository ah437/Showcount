// Storage for the browser demo and for tests
export function memoryStore(d = { clubs: [], events: [], guests: [], activity: [] }) {
  const upd = (list, id, f) => { const i = list.findIndex(x => x.id === id); list[i] = { ...list[i], ...f }; };
  return { data: d, clubs: () => d.clubs, addClub: c => d.clubs.push(c), clubByKey: h => d.clubs.find(c => c.key_hash === h),
    addEvent: e => d.events.push(e), event: id => d.events.find(e => e.id === id), eventsOf: id => d.events.filter(e => e.club_id === id), updateEvent: (id, f) => upd(d.events, id, f),
    addGuest: g => d.guests.push(g), guest: id => d.guests.find(g => g.id === id), guestByToken: h => d.guests.find(g => g.token_hash === h), guestsOf: id => d.guests.filter(g => g.event_id === id), updateGuest: (id, f) => upd(d.guests, id, f),
    addActivity: a => d.activity.push(a) };
}
