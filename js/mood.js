// The cloth follows the visitor's clock. Four hand-picked rooms, never a blend: morning window, plain day, low sun through blinds, one lamp.
// `sun` is how far a ball's shadow reaches, in ball radii. 'lamp' throws shadows away from the middle of the table.
export const MOODS = {
  dawn: { name: 'Sage', cloth: '#3d7c69', rail: '#2f6555', frame: '#1f463b', hole: '#0c1f19', shade: 'rgba(12,42,34,.32)', sun: [1.25, 0.6] },
  day: { name: 'Spruce', cloth: '#0f7a55', rail: '#0a5f43', frame: '#06402e', hole: '#04110d', shade: 'rgba(3,40,28,.34)', sun: [0.32, 0.42] },
  dusk: { name: 'Burgundy', cloth: '#7d2440', rail: '#641a32', frame: '#430f21', hole: '#17050b', shade: 'rgba(45,5,20,.42)', sun: [-1.35, 0.5] },
  late: { name: 'Midnight', cloth: '#21143f', rail: '#190f31', frame: '#0e081d', hole: '#05030c', shade: 'rgba(6,2,20,.55)', sun: 'lamp' },
  black: { name: 'Black', cloth: '#1f1f25', rail: '#17171b', frame: '#0c0c0f', hole: '#000', shade: 'rgba(0,0,0,.5)', sun: [0.5, 0.6] },   // not on the clock: only for someone who clears the table in one shot
};
export const byHour = h => h < 5 || h >= 21 ? 'late' : h < 9 ? 'dawn' : h < 17 ? 'day' : 'dusk';
export const after = (k, black) => { const a = Object.keys(MOODS).filter(m => black || m !== 'black'); return a[(a.indexOf(k) + 1) % a.length]; };
