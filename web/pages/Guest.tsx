import { useState } from 'react';
import type { Ops } from '../../shared/service.ts';
import { MEALS, type Meal } from '../../shared/order.ts';
import { asGuest, http, local, saved } from '../api.ts';
import { Problem, useAct, when } from '../ui.tsx';
type Me = Awaited<ReturnType<Ops['me']>>;
export type GuestCard = Me | { event: Me['event'] };
export function GuestPage({ card, token, x, update }: { card: GuestCard; token?: string; x: boolean; update: (c: GuestCard, token?: string) => void }) {
  const { busy, error, act } = useAct(), [name, setName] = useState(''), [meal, setMeal] = useState<Meal>(MEALS[0]), e = card.event, me = 'answer' in card ? card : null;
  const say = (a: Parameters<Ops['answer']>[0]) => act(async () => update(await (x ? (await local()).story.asGuest(token!) : asGuest(token!))('answer', a)));
  const rsvp = (answer: 'going' | 'maybe' | 'no') => act(async () => { if (!name.trim()) { document.getElementById('g-name')?.focus(); throw new Error('Add your name first.'); } const { token: t } = await http(() => null)('rsvp', { id: e.id, name, meal, answer }); saved.put('guest-' + e.id, t); update(await asGuest(t)('me'), t); });
  const out = me && (me.check === 'no' || me.answer === 'no');
  return <div className="wrap guest"><p className="eyebrow">You’re invited</p><h1>{e.name}</h1><p>{when(e.starts_at)}<br />{e.place}</p>
    {!me ? e.open ? <div className="stack"><label>Your name<input id="g-name" value={name} maxLength={60} autoComplete="given-name" onChange={v => setName(v.target.value)} /></label><label>Food<select id="g-meal" value={meal} onChange={v => setMeal(v.target.value as Meal)}>{MEALS.map(m => <option key={m}>{m}</option>)}</select></label><div className="choices"><button disabled={busy} onClick={() => rsvp('going')}>I’ll be there</button><button disabled={busy} className="plain" onClick={() => rsvp('maybe')}>Maybe</button><button disabled={busy} className="plain" onClick={() => rsvp('no')}>Can’t make it</button></div><p className="soft">We keep your name, food choice and whether you came, so there’s enough to eat. No email or phone number.</p></div> : <p>RSVPs are closed because the food’s been ordered. Ask the organizer if you can still come.</p>
      : me.checking && !me.check ? <><h2>{me.version === 'A' ? 'Are you still coming?' : 'Should we order you a plate?'}</h2><p>The food order goes in {when(e.order_by)}</p><div className="choices"><button disabled={busy} onClick={() => say({ check: 'yes' })}>{me.version === 'A' ? 'Yes, I’m coming' : 'Yes, save me one'}</button><button disabled={busy} className="plain" onClick={() => say({ check: 'no' })}>{me.version === 'A' ? 'I can’t make it' : 'No, give mine away'}</button></div></>
      : <div role="status"><h2>{out ? 'Thanks for telling us' : me.check === 'yes' ? 'There’s a plate with your name on it' : me.answer === 'maybe' ? 'Got it, you’re a maybe' : 'You’re on the list'}</h2><p>{out ? 'That’s one less plate in the bin.' : 'We might check in once more before we order.'}</p>{e.open ? <button className="plain" disabled={busy} onClick={() => say(me.checking ? { check: out ? 'yes' : 'no' } : { answer: out ? 'going' : 'no' })}>{out ? 'I can come after all' : 'I can’t make it any more'}</button> : <p className="soft">Answers are locked now because the food’s been ordered.</p>}</div>}
    <Problem text={error} /></div>;
}
