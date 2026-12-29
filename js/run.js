// Run mode: three tables, a score target on each, one power-up between them. Pure rules, no DOM.
import { perks } from './content.js';

export const tables = [
  { name: 'Localhost', balls: 8, shots: 9, target: 45, note: 'Works on my machine. A gentle warm-up.' },
  { name: 'Staging', balls: 10, shots: 9, target: 110, cloth: 1.6, note: 'Slow cloth: balls lose speed faster.' },
  { name: 'Production', balls: 12, shots: 9, target: 200, outage: true, note: 'Live incident: one pocket is down, and it moves after every shot.' },
];

export class Run {
  constructor(rnd = Math.random) { this.rnd = rnd; this.level = 0; this.perks = []; this.total = 0; this.begin(); }
  has(id) { return this.perks.includes(id); }
  get table() { return tables[this.level]; }
  begin() {
    this.score = 0; this.shots = this.table.shots + (this.has('war') ? 2 : 0);
    this.streak = 0; this.retries = this.has('retry') ? 2 : 0; this.lastPocket = -1; this.state = 'play';
    this.blocked = this.table.outage ? Math.floor(this.rnd() * 6) : -1;
  }
  nums() { return shuffle([...Array(15)].map((_, i) => i + 1), this.rnd).slice(0, this.table.balls); }
  opts() {
    return { pockets: this.has('scale') ? 1.25 : 1, magnet: this.has('magnet') ? 2.6 : 0, guard: this.has('guard'),
      fork: this.has('fork'), blast: this.has('blast'), cloth: this.table.cloth || 1, blocked: this.blocked };
  }
  // pots: [{n, p}] in order; left: ball numbers still on the table before the shot
  settle(pots, scratch, left) {
    const out = { lines: [], points: 0, mult: 1, free: false };
    if (pots.length && !scratch) {
      this.streak++;
      const low = Math.min(...left);
      for (const { n, p } of pots) {
        let v = 10 + n; if (this.has('root') && n === low) { v *= 3; out.lines.push('Root cause: triple'); }
        out.points += v;
        if (this.has('cache') && p === this.lastPocket) { out.mult += 3; out.lines.push('Cache hit: +3'); }
        this.lastPocket = p;
      }
      if (pots.length > 1) { out.mult += pots.length - 1; out.lines.push(`${pots.length} in one shot: +${pots.length - 1}`); }
      if (this.streak > 1) { const s = Math.min(3, this.streak - 1); out.mult += s; out.lines.push(`Streak: +${s}`); }
      if (this.has('ledger') && pots.length > 1) { out.mult *= 2; out.lines.push('Double entry: x2'); }
    } else this.streak = 0;
    if (scratch) out.lines.push('Scratch: no score');
    out.gain = out.points * out.mult; this.score += out.gain; this.total += out.gain;
    if (!pots.length && !scratch && this.retries > 0) { this.retries--; out.free = true; out.lines.push('Idempotent retry: shot refunded'); }
    else this.shots--;
    if (this.table.outage) { const n = Math.floor(this.rnd() * 5); this.blocked = n >= this.blocked ? n + 1 : n; }
    const cleared = left.length === pots.length;
    if (this.score >= this.table.target || cleared && !scratch) this.state = this.level === 2 ? 'won' : 'draft';
    else if (this.shots <= 0 || cleared) this.state = 'lost';
    return out;
  }
  offer() { return shuffle(perks.filter(p => !this.has(p.id)), this.rnd).slice(0, 3); }
  take(id) { this.perks.push(id); this.level++; this.begin(); }
}
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
