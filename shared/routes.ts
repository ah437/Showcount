// The whole API in one list. The server builds its routes from it and the web app builds its requests from it, so they can't disagree.
export const ROUTES = {
  createClub: ['POST', '/clubs'], club: ['GET', '/club'], addPast: ['POST', '/club/past-events'], removePast: ['DELETE', '/club/past-events/:id'], insights: ['GET', '/club/insights'], updateClub: ['PATCH', '/club'], backup: ['GET', '/club/backup'], restore: ['POST', '/club/backup'],
  createEvent: ['POST', '/events'], event: ['GET', '/events/:id'], updateEvent: ['PATCH', '/events/:id'], addGuests: ['POST', '/events/:id/guests'], updateGuest: ['PATCH', '/events/:id/guests/:guest'],
  sendCheck: ['POST', '/events/:id/check'], lockOrder: ['POST', '/events/:id/order'], unlockOrder: ['DELETE', '/events/:id/order'], walkIn: ['POST', '/events/:id/walk-ins'],
  close: ['POST', '/events/:id/close'], reopen: ['DELETE', '/events/:id/close'], forget: ['DELETE', '/events/:id/names'], rate: ['PUT', '/events/:id/felt'],
  invite: ['GET', '/invites/:id'], rsvp: ['POST', '/invites/:id/rsvps'], me: ['GET', '/me'], answer: ['PATCH', '/me'], site: ['GET', '/site'],
} as const satisfies Record<string, readonly ['GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE', string]>;
export type Op = keyof typeof ROUTES;
