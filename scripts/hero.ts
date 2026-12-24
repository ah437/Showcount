// The picture at the top of the README: replies go in, a forecast comes out, and the right number of pizzas gets stacked up.
// This runs inside the page. It sets up window.draw(t), which draws the moment t. Every movement repeats exactly once a loop, so there's no first or last frame.
export type Story = { yes: number; come: number; plates: number; pizzas: number; tooMany: number; chance: number[]; loop: number };

export function hero({ yes, come, plates, pizzas, tooMany, chance, loop }: Story) {
  const BLUE = '#2348c7', DEEP = '#1b3aa8', INK = '#131a35', PALE = '#b9c8f9', RIM = '#a9baf5', SOFT = '#4d5674';
  const { PI, sin, cos, exp, min, max, floor, round } = Math, clamp = (k: number) => min(1, max(0, k)), mix = (a: number, b: number, k: number) => a + (b - a) * k, wrap = (t: number) => ((t % loop) + loop) % loop;
  const soft = (k: number) => k * k * k * (k * (k * 6 - 15) + 10), span = (t: number, at: number, len: number) => clamp((t - at) / len), spring = (x: number) => x <= 0 ? 0 : 1 - exp(-9 * x) * (cos(15 * x) + .6 * sin(15 * x));
  const n = (x: number) => String(+x.toFixed(2)), at = (x: number, y: number, more = '') => `transform="translate(${n(x)} ${n(y)})${more}"`;

  // Where things are
  const card = { x: 430, y: 40, w: 420, h: 560 }, left = card.x + 32, right = card.x + card.w - 32, floorY = 540, tall = 172, step = (right - left) / (yes + 1), over = (k: number) => left + (k + .5) * step;
  const stack = { x: 1040, y: 590, w: 228, pitch: 20.5 }, slot = (i: number) => stack.y - (i + .5) * stack.pitch;

  // When things happen, in seconds
  const T = { serve: .8, gap: .19, fly: .52, spare: 3.2, leave: 3.45, tidy: 4.05 };
  const seen = (t: number) => soft(span(t, 0, .75)) * (1 - soft(span(t, 4.2, loop - 4.2))), sure = (t: number) => soft(span(t, .4, .7)) * (1 - soft(span(t, 4, .55))); // the forecast settles, then the order

  const replies = ['Yes!', 'I’m in', 'Count me in', 'Yep!', 'I’ll be there', 'Yes please', 'Of course'], wide = [76, 80, 142, 74, 140, 126, 118], lanes = [2, 5, 0, 3, 1, 4];
  document.body.innerHTML = `<style>body{margin:0;width:1280px;height:640px;overflow:hidden;background:${BLUE}}svg{display:block}.big{font:700 132px Gabarito;letter-spacing:-3px;font-variant-numeric:tabular-nums}.say{font:600 29px "Instrument Sans"}.chat{font:600 22px "Instrument Sans"}.name{font:700 28px Gabarito}.flag{font:600 20px "Instrument Sans";font-variant-numeric:tabular-nums}.end{font:600 18px "Instrument Sans"}</style><svg id="stage" width="1280" height="640" viewBox="0 0 1280 640"></svg>`;
  const stage = document.getElementById('stage')!;

  const chat = (t: number) => Array.from({ length: yes }, (_, i) => { // one bubble for each person who said yes
    const age = wrap(t - i * loop / yes), u = age / 1.75; if (u >= 1) return ''; const kind = (i * 3) % 7, w = wide[kind], y0 = 316 + lanes[i % 6] * 51, pull = u ** 4;
    const x = -90 + 590 * (.78 * u + .22 * pull), y = mix(y0, 440, pull * .5) + 3.5 * sin(2 * PI * (age / 1.6 + i * .37)), s = .94 - .42 * soft(span(u, .55, .45)), lean = 2 * sin(2 * PI * (age / 1.9 + i * .21));
    return `<g ${at(x, y, ` rotate(${n(lean)}) scale(${n(s)})`)}><path d="M${-w / 2 + 14} 12l-7 14 21-8z" fill="#fff"/><rect x="${-w / 2}" y="-19" width="${w}" height="38" rx="19" fill="#fff"/><text class="chat" text-anchor="middle" y="7.500" fill="${BLUE}">${replies[kind]}</text></g>`; }).join('');

  const pizza = (flat: number) => `<g transform="scale(1 ${n(flat)})"><circle r="40" fill="#c9792b"/><circle r="34" fill="#f4b942"/>${[[-14, -12], [12, -17], [18, 8], [-4, 6], [-18, 14], [6, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.500" fill="#d9402b"/>`).join('')}</g>`;
  const box = (w: number, h: number) => `<rect x="${n(-w / 2)}" y="${n(-h / 2)}" width="${n(w)}" height="${n(h)}" rx="4" fill="#fff"/><rect x="${n(-w / 2)}" y="${n(h / 2 - 5)}" width="${n(w)}" height="5" rx="2.500" fill="${RIM}"/><rect x="${n(w / 2 - 40)}" y="${n(-h / 2)}" width="16" height="${n(h)}" fill="#f4b942"/>`;

  const order = (t: number) => {
    const slots = Array.from({ length: tooMany }, (_, i) => { // dashed outlines: what you'd buy if everyone came
      const born = T.tidy + i * .035, gone = i < pizzas ? T.serve + i * T.gap + T.fly - .06 : T.spare + (i - pizzas) * .05, age = wrap(t - born), life = gone + loop - born, k = spring(age * .9), end = span(age, life, .22), show = clamp(age / .12) * (1 - end);
      return show <= 0 ? '' : `<g ${at(stack.x, slot(i) - (i < pizzas ? 0 : 26 * end), ` scale(${n(mix(.7, 1, k) * (1 + .12 * end))})`)} opacity="${n(show)}"><rect x="${-stack.w / 2 + 2}" y="-7.500" width="${stack.w - 4}" height="15" rx="4" fill="none" stroke="${RIM}" stroke-width="2" stroke-dasharray="8 6" stroke-dashoffset="${n(-14 * 4 * t / loop)}"/></g>`; }).join('');
    let boxes = ''; for (let i = 0; i < pizzas; i++) {
      const go = T.serve + i * T.gap, x = t - go, u = x / T.fly; if (u <= 0) continue;
      if (u < 1) { const px = mix(card.x + card.w - 50, stack.x, sin(PI / 2 * u)), py = mix(430, slot(i), u * u) - 74 * 4 * u * (1 - u) * (1 - .35 * u), shut = soft(span(u, .62, .38)); // a pizza tips over in the air and lands as a box
        boxes += `<g ${at(px, py, ` rotate(${n(-24 * (1 - u) * sin(PI * u) + 0)})`)}>${shut < 1 ? `<g opacity="${n(1 - span(shut, .5, .5))}">${pizza(mix(1, .22, soft(u)))}</g>` : ''}${shut > 0 ? `<g opacity="${n(clamp(shut * 2))}">${box(mix(80, stack.w, shut), 18.5)}</g>` : ''}</g>`; continue; }
      let press = 0; for (let j = i; j < pizzas; j++) { const hit = t - (T.serve + j * T.gap + T.fly); if (hit > 0) press += (j === i ? 3.2 : 1.7) * exp(-10 * hit) * cos(26 * hit) * clamp(hit / .02); } // the pile gives a little under each one
      const away = t - T.leave - i * .014, lean = -14 * sin(PI * span(away, 0, .3)), slide = away > .12 ? 470 * ((away - .12) / .52) ** 2.4 : 0; if (slide > 420) continue;
      boxes += `<g ${at(stack.x + lean + slide + 2.4 * sin(2 * PI * (t * 5 / loop) - i * .35) * (i / pizzas), slot(i) + press)}>${box(stack.w + press * 2, 18.5)}</g>`; }
    return slots + boxes; };

  const forecast = (t: number) => { // starts with everyone coming, then spreads out into the app's real forecast
    const k = seen(t), f = sure(t), mean = chance.reduce((s, p, i) => s + p * i, 0), top = max(...chance), middle = mix(yes, mean, k), width = mix(.07, 1, k ** 1.4), limit = mix(yes, plates, f);
    const p = (x: number) => { const i = floor(x), r = x - i; return mix(chance[i] ?? 0, chance[i + 1] ?? 0, r); };
    const bars = Array.from({ length: yes + 1 }, (_, i) => { const ripple = 1 + .045 * sin(2 * PI * (t * 3 / loop - i / 14)) * k, h = max(3, tall * p(mean + (i - middle) / width) / top * ripple), x = over(i); return `<rect x="${n(x - step * .37)}" y="${n(floorY - h)}" width="${n(step * .74)}" height="${n(h)}" rx="2.500" fill="${i <= limit + .5 ? BLUE : PALE}"/>`; }).join('');
    const x = over(limit) + step / 2, w = 134, mid = min(right + 16 - w / 2, x), dip = -7 * sin(PI * f) + 2.5 * sin(2 * PI * t * 2 / loop);
    return `${bars}<rect x="${left}" y="${floorY + 3}" width="${right - left}" height="2.500" rx="1.200" fill="${PALE}"/><text class="end" x="${left}" y="${floorY + 30}" fill="${SOFT}">0 people</text><text class="end" x="${right}" y="${floorY + 30}" text-anchor="end" fill="${SOFT}">${yes}</text>
      <rect x="${n(x - 2)}" y="${n(326 + dip)}" width="4" height="${n(floorY - 326 - dip + 4)}" rx="2" fill="${INK}"/><g ${at(mid, 312 + dip)}><rect x="${-w / 2}" y="-19" width="${w}" height="38" rx="19" fill="${INK}"/><text class="flag" text-anchor="middle" y="7" fill="#fff">order for ${round(limit)}</text></g>`; };

  const number = (x: number, value: number, say: string, a: string, b: string, puff: number) => `<g ${at(x, 222, ` scale(${n(1 + .05 * puff)})`)}><text class="big" x="-5" fill="${a}">${value}</text></g><text class="say" x="${x}" y="266" fill="${b}">${say}</text>`;
  (window as any).draw = (now: number) => { const t = wrap(now), k = seen(t), f = sure(t), swell = (v: number) => sin(PI * v);
    stage.innerHTML = `${chat(t)}${order(t)}<rect x="${card.x}" y="${card.y + 12}" width="${card.w}" height="${card.h}" rx="34" fill="${DEEP}"/><rect x="${card.x}" y="${card.y}" width="${card.w}" height="${card.h}" rx="34" fill="#fff"/><text class="name" x="${left}" y="92" fill="${BLUE}">Showcount</text>${forecast(t)}
      ${number(64, yes, 'said yes', '#fff', '#fff', 0)}${number(left, round(mix(yes, come, k)), 'will probably come', INK, SOFT, swell(k))}${number(stack.x - stack.w / 2, round(mix(tooMany, pizzas, f)), 'pizzas to order', '#fff', '#fff', swell(f))}`; };
}
