/* One entry per painting.
   place   shots in the same place change quickly; a new place bleeds in slowly
   focus   0 left .. 1 right: what a narrow phone screen keeps in view
   cam     [x, y, zoom,  x, y, zoom,  seconds]: slow drift from the first to the second
   weather rain | ash | snow | leaves      fog 0..1      night: pale rain on dark paintings */
(function () {
  const PUSH = [0, 0, 1.03, 0, -.006, 1.13, 11], PULL = [0, 0, 1.14, 0, 0, 1.04, 11], LEFT = [.022, 0, 1.09, -.022, 0, 1.09, 13], RIGHT = [-.022, 0, 1.09, .022, 0, 1.09, 13], RISE = [0, .02, 1.09, 0, -.02, 1.09, 12], CLOSE = [0, 0, 1.04, .006, -.004, 1.10, 10];
  const S = window.SHOTS = {}, set = (place, o, list) => { for (const n in list) { const [focus, cam, x] = list[n]; S[n] = Object.assign({ bg: n, place, focus, cam }, o, x || {}); } };
  const ORANGE = [.86, .40, .10], EMBER = [.93, .34, .07];
  S.title = { bg: 'title', place: 'title', focus: .72, cam: [0, 0, 1.03, -.012, 0, 1.10, 26], weather: 'leaves', acc: ORANGE, fog: .4 };
  set('tree', { weather: 'leaves', acc: ORANGE, fog: .35 }, { p_tree: [.5, PUSH], p_aki: [.5, CLOSE], p_ren: [.5, CLOSE], p_hands: [.5, PUSH] });
  set('hall', { fog: .30 }, { h_wide: [.5, PUSH], h_kuroda: [.5, PUSH, { who: 'KURODA', mouth: [.5065, .2550, .0135, .0036], lids: [[.4912, .2008, .0082, .0054], [.5215, .2005, .0082, .0054]], lamps: [[.153, .47, .16, 1], [.862, .485, .16, 1], [.277, .515, .08, .8], [.752, .515, .08, .8], [.697, .52, .07, .6]], glow: [1, .50, .16, .22], bones: [{ x: .505, y: .52, rx: .15, ry: .24, dy: -.0035, sc: .008 }, { x: .505, y: .2, rx: .07, ry: .16, rot: .012, dy: -.002, f: 1.45 }] }], h_ren: [.5, CLOSE], h_kuroda_c: [.5, CLOSE], h_sword: [.5, RIGHT] });
  set('river', { weather: 'rain', wAmt: .55, fog: .55 }, { r_wide: [.5, LEFT], r_hana: [.5, CLOSE], r_ren: [.5, CLOSE], r_cross: [.5, RIGHT] });
  set('village', { weather: 'ash', acc: EMBER, fog: .55 }, { v_wide: [.5, PUSH], v_arrow: [.5, CLOSE], v_hana: [.5, CLOSE], v_ren: [.5, CLOSE], v_guard: [.5, PUSH], v_knees: [.5, CLOSE], v_purse: [.5, CLOSE] });
  set('shrine', { weather: 'rain', fog: .40 }, { s_wide: [.5, PUSH], s_aki: [.68, CLOSE, { who: 'AKI', mouth: [.6695, .2885, .0075, .0075], lids: [[.6826, .2349, .0074, .0058], [.6577, .2457, .0052, .0062]], bones: [{ x: .70, y: .52, rx: .13, ry: .24, dy: -.006, sc: .012, f: 2.1 }, { x: .69, y: .22, rx: .06, ry: .14, rot: .02, dy: -.004, f: 2.1 }], wind: [[.72, .20, .07, .006], [.20, .22, .32, .007], [.63, .76, .07, .006]] }], s_ren: [.5, CLOSE], s_aki_c: [.5, CLOSE], s_ren_c: [.5, CLOSE], s_hana: [.5, CLOSE], s_letter: [.5, CLOSE], s_two: [.5, PULL], s_struck: [.5, CLOSE], s_throat: [.5, PUSH] });
  set('gate', { weather: 'rain', wAmt: .5, fog: .8 }, { s_gate: [.5, PULL] });
  set('torch', { weather: 'rain', night: true, fog: .30 }, { t_torch: [.5, RISE], t_ren: [.5, CLOSE], t_aki: [.5, CLOSE], o_fall: [.5, PULL], o_burn: [.5, CLOSE], e_boat: [.5, LEFT] });
  set('hall', { fog: .30 }, { o_ren: [.5, CLOSE] });
  set('snow', { weather: 'snow', fog: .35 }, { e_snow: [.5, PUSH], e_ren0: [.5, CLOSE], e_ren: [.5, CLOSE], e_fruit: [.5, PUSH] });
  set('hall', { fog: .35 }, { g_enter: [.5, PUSH], g_aki: [.5, CLOSE], g_ren: [.5, CLOSE], g_kuroda: [.5, PUSH], g_sword: [.5, CLOSE], g_floor: [.5, LEFT], g_men: [.5, RIGHT], g_guard: [.5, CLOSE], g_steward: [.5, CLOSE] });
  set('tree', { weather: 'leaves', acc: ORANGE, fog: .35 }, { g_tree: [.5, PULL], g_two: [.5, PUSH] });
  set('duel', {}, { d_village: [.5, PUSH, { weather: 'ash', acc: EMBER, fog: .55, veil: [.90, .885, .85, .30] }], d_shrine: [.5, PUSH, { weather: 'rain', fog: .5, veil: [.90, .90, .88, .40] }], d_torch: [.5, PUSH, { weather: 'rain', night: true, fog: .4, veil: [.62, .47, .40, .12] }], d_hall: [.5, PUSH, { fog: .5, veil: [.66, .60, .54, .16] }] });

  /* ---- life in each painting, measured on the painting itself (0..1 across and down) ----
     lamps [x, y, radius, strength]   lids [eye x, eye y, half width, half height]   mouth [x, y, half width, how far it opens]   wind [x, y, radius, amount]
     man(): one breathing figure: middle of the body, middle of the head, size (1 = medium shot) */
  const man = (bx, by, hx, hy, s, f) => [{ x: bx, y: by, rx: .14 * s, ry: .24 * s, dy: -.0045 * s, sc: .009, f: f || 1.5 }, { x: hx, y: hy, rx: .065 * s, ry: .15 * s, rot: .014, dy: -.003 * s, f: f || 1.5 }];
  // near(): a slow push towards a face, never past the edge of the painting
  const near = (hx, hy, z, sec) => { const at = z => { const h = .5 / z, c = (v, lo) => Math.max(lo, Math.min(1 - lo, v)); return [(c(.5 + (hx - .5) * .7, h + .015) - .5), (c(hy + .20 / z, h + .015) - .5), z]; }; return [...at(z * .93), ...at(z), sec || 9]; };
  const CANDLE = [1, .50, .16, .22], FIRE = [1, .42, .12, .30];
  const tune = (n, o) => Object.assign(S[n], o);
  tune('h_wide', { lamps: [[.194, .67, .09, .9], [.811, .67, .09, .9], [.243, .62, .10, .8], [.770, .62, .10, .8], [.64, .575, .09, .6]], glow: CANDLE, bones: man(.5, .55, .5, .41, .45) });
  tune('h_kuroda', { cam: near(.505, .20, 1.26) }); tune('s_aki', { cam: near(.68, .24, 1.34) });
  tune('h_ren', { cam: near(.52, .26, 1.30), who: 'REN', lids: [[.5145, .2630, .0085, .0056], [.5415, .2575, .0062, .0064]], mouth: [.5235, .3135, .0078, .0060], lamps: [[.845, .585, .19, 1], [.154, .615, .08, .8]], glow: CANDLE, bones: man(.5, .6, .515, .24, 1) });
  tune('r_wide', { pan: [.24, .72, 5], bones: [...man(.225, .45, .235, .2, .7), { x: .75, y: .66, rx: .17, ry: .30, dy: .0045, rot: .006, f: .8 }], wind: [[.07, .72, .16, .008], [.94, .52, .13, .007], [.36, .86, .17, .009]] });
  tune('d_hall', { lamps: [[.075, .41, .13, 1], [.94, .405, .13, 1], [.234, .475, .07, .8], [.755, .50, .07, .8], [.857, .485, .09, .8]], glow: CANDLE });
  tune('d_torch', { lamps: [[.80, .57, .14, 1], [.72, .61, .10, .8], [.64, .63, .07, .7]], glow: FIRE });
  const REEDS = [[.10, .70, .17, .009], [.92, .68, .17, .009]];
  tune('r_hana', { cam: near(.51, .16, 1.42), who: 'HANA', lids: [[.5110, .1420, .0070, .0052], [.4915, .1420, .0055, .0060]], mouth: [.5015, .1872, .0085, .0062], bones: [{ x: .51, y: .8, rx: .30, ry: .45, dy: .004, rot: .005, f: .8 }, ...man(.52, .5, .515, .16, .9)], wind: [...REEDS, [.53, .42, .11, .005]] });
  tune('r_ren', { cam: near(.51, .17, 1.42), who: 'REN', lids: [[.5095, .1495, .0080, .0054], [.5300, .1480, .0048, .0066]], mouth: [.5195, .2008, .0078, .0056], bones: man(.485, .55, .505, .17, 1), wind: [...REEDS, [.49, .07, .05, .006]] });
  const SMOKE = [[.34, .22, .20, .012], [.66, .28, .17, .010]];
  tune('v_wide', { bones: [{ x: .48, y: .68, rx: .035, ry: .2, dy: .0025, rot: .012, f: 2.4 }, { x: .575, y: .68, rx: .04, ry: .2, dy: .003, rot: -.012, f: 2.1, h: 1 }], wind: SMOKE });
  tune('v_hana', { who: 'HANA', cam: near(.51, .16, 1.45), lids: [[.4925, .1510, .0072, .0056], [.5175, .1500, .0088, .0056]], mouth: [.5080, .1958, .0095, .0066], bones: man(.52, .5, .515, .16, .9), wind: [SMOKE[0], [.52, .42, .11, .006]] });
  tune('v_ren', { who: 'REN', cam: near(.52, .23, 1.35), lids: [[.5135, .2060, .0085, .0076], [.5450, .2030, .0052, .0070]], mouth: [.5295, .2700, .0095, .0044], bones: man(.5, .6, .51, .2, 1), wind: [[.30, .20, .16, .011], [.67, .40, .10, .010], [.49, .06, .04, .006]] });
  tune('v_guard', { who: null, cam: [0, -.075, 1.18, 0, -.135, 1.42, 7], lids: [[.4950, .2105, .0065, .0058], [.5205, .2105, .0065, .0058]], bones: man(.505, .5, .507, .19, 1.1, 1.8), wind: [[.42, .22, .16, .016], [.62, .28, .13, .014], [.51, .06, .10, .012]], lamps: [[.575, .45, .10, .8], [.40, .42, .09, .7], [.62, .78, .10, .5]], glow: FIRE });
  tune('v_knees', { who: 'GUARD', cam: near(.50, .28, 1.38), lids: [[.4850, .2555, .0058, .0072], [.5085, .2565, .0078, .0076]], mouth: [.4945, .3130, .0085, .0040], bones: man(.52, .6, .505, .25, 1, 2.4), wind: [[.30, .22, .15, .011], [.72, .32, .12, .010]] });
  tune('v_purse', { cam: near(.70, .38, 1.38), bones: [{ x: .55, y: .55, rx: .25, ry: .35, dy: .003, rot: .004, f: 1.2 }], wind: [[.42, .16, .12, .012]] });
  tune('s_wide', { pan: [.19, .66, 5], cam: [.03, 0, 1.06, -.012, 0, 1.12, 13], bones: [...man(.17, .6, .17, .4, .8), ...man(.64, .7, .642, .55, .4)], wind: [[.45, .16, .13, .010], [.88, .22, .16, .009], [.40, .88, .22, .008]] });
  tune('s_ren', { who: 'REN', focus: .54, cam: near(.55, .25, 1.42), lids: [[.5425, .2580, .0082, .0074], [.5650, .2524, .0060, .0070]], mouth: [.5560, .3055, .0078, .0046], bones: man(.545, .62, .54, .22, 1), wind: [[.60, .22, .07, .008], [.30, .10, .16, .009], [.42, .88, .10, .006]] });
  tune('s_aki_c', { who: 'AKI', focus: .53, cam: near(.53, .40, 1.14), lids: [[.5675, .3500, .0270, .0190]], mouth: [.5250, .5190, .0190, .0100], bones: man(.56, .85, .54, .35, 1.7, 2), wind: [[.68, .45, .06, .005], [.40, .45, .05, .005], [.20, .20, .14, .008]] });
  tune('s_ren_c', { who: 'REN', focus: .52, cam: near(.52, .34, 1.16), lids: [[.4787, .3263, .0215, .0165], [.5537, .3242, .0215, .0165]], mouth: [.5169, .4750, .0205, .0120], bones: man(.52, .85, .52, .3, 1.7), wind: [[.61, .43, .05, .005], [.43, .45, .04, .005]] });
  tune('s_hana', { who: 'HANA', focus: .44, cam: near(.45, .36, 1.50), lids: [[.4286, .3595, .0030, .0034], [.4403, .3580, .0038, .0034]], mouth: [.4365, .3812, .0048, .0036], bones: man(.46, .6, .44, .36, .7), lamps: [[.382, .37, .15, 1]], glow: [1, .62, .26, .30], wind: [[.60, .20, .12, .009], [.20, .20, .16, .008]] });
  tune('s_letter', { cam: [0, -.01, 1.04, 0, .06, 1.24, 9], bones: [{ x: .5, y: .5, rx: .25, ry: .4, dy: .003, rot: .005, f: 1.3 }] });
  tune('s_gate', { pan: [.36, .62, 4], cam: [-.02, -.02, 1.16, .015, -.04, 1.24, 9], bones: [...man(.34, .6, .35, .27, .9), ...man(.70, .6, .67, .32, .9, 1.8)], wind: [[.88, .30, .12, .010], [.72, .32, .03, .006]] });
  tune('s_struck', { who: 'AKI', focus: .50, cam: near(.52, .38, 1.36), mouth: [.5190, .4190, .0050, .0050], bones: man(.5, .65, .505, .38, .95, 2.6), wind: [[.50, .10, .13, .009], [.76, .72, .14, .008], [.22, .86, .16, .007]] });
  tune('t_ren', { who: 'REN', focus: .52, cam: [.105, -.115, 1.42, .098, -.130, 1.50, 10], lids: [[.4619, .2760, .0128, .0120], [.5172, .2740, .0165, .0104]], mouth: [.4915, .3793, .0165, .0110], bones: man(.52, .75, .505, .27, 1.3), lamps: [[.20, .55, .30, .8]], glow: FIRE, wind: [[.44, .33, .04, .005], [.52, .06, .06, .006]] });
  tune('t_aki', { who: 'AKI', focus: .47, cam: [-.115, -.115, 1.42, -.105, -.130, 1.50, 10], lids: [[.5312, .2540, .0150, .0118]], mouth: [.5020, .3516, .0170, .0110], bones: man(.51, .75, .505, .27, 1.3, 2), lamps: [[.80, .42, .30, .7]], glow: FIRE, wind: [[.42, .30, .05, .006], [.58, .28, .05, .006], [.40, .43, .04, .008]] });
  tune('o_fall', { cam: [-.03, .04, 1.22, .01, .02, 1.05, 16], night: true, wind: [[.70, .65, .16, .010], [.15, .68, .12, .008], [.90, .62, .12, .010]] });
  tune('o_ren', { who: 'REN', cam: near(.507, .23, 1.40, 12), lids: [[.4910, .2180, .0098, .0066], [.5200, .2172, .0098, .0066]], mouth: [.5080, .2752, .0110, .0058], bones: man(.507, .6, .507, .22, 1, 1.2), lamps: [[.155, .60, .10, 1], [.249, .685, .10, 1], [.777, .615, .08, .8], [.853, .60, .11, 1], [.278, .60, .06, .6]], glow: CANDLE });
  tune('o_burn', { focus: .5, cam: [0, -.01, 1.08, .01, -.07, 1.28, 7], lamps: [[.55, .36, .24, 1]], glow: FIRE, wind: [[.56, .30, .09, .022], [.62, .14, .16, .016]], bones: [{ x: .47, y: .6, rx: .2, ry: .35, dy: .002, rot: .006, f: 1.7 }] });
  tune('e_snow', { focus: .40, cam: [-.02, .02, 1.10, .01, .05, 1.20, 14], lamps: [[.505, .85, .15, 1]], glow: FIRE, bones: man(.35, .75, .357, .66, .5, 1.2), wind: [[.45, .16, .20, .007], [.505, .82, .035, .014], [.20, .20, .16, .005]] });
  tune('e_fruit', { focus: .48, cam: [-.02, 0, 1.06, .01, .06, 1.34, 10], lamps: [[.735, .72, .09, .7]], glow: FIRE, wind: [[.42, .22, .10, .008], [.18, .15, .12, .005]] });
  tune('g_enter', { cam: [0, .02, 1.05, .005, -.02, 1.30, 12], bones: [{ x: .455, y: .55, rx: .05, ry: .3, dy: .0028, rot: .008, f: 2.6 }, { x: .57, y: .57, rx: .05, ry: .3, dy: .0028, rot: -.008, f: 2.6, h: 1.6 }], lamps: [[.50, .42, .26, .7], [.105, .745, .08, 1], [.78, .62, .07, .9], [.915, .68, .09, 1], [.83, .74, .06, .8]], glow: [1, .72, .40, .10], wind: [[.40, .50, .10, .010], [.66, .40, .10, .010]] });
  tune('g_aki', { who: 'AKI', cam: near(.51, .24, 1.36), lids: [[.5242, .2002, .0090, .0050]], mouth: [.5080, .2660, .0074, .0050], bones: man(.51, .55, .51, .2, 1, 2), lamps: [[.155, .65, .10, 1], [.109, .69, .08, .9], [.243, .68, .07, .8], [.853, .65, .10, 1], [.735, .66, .07, .8]], glow: CANDLE });
  tune('g_ren', { who: 'REN', cam: near(.52, .18, 1.42), lids: [[.5063, .1732, .0088, .0064], [.5337, .1713, .0058, .0068]], mouth: [.5200, .2256, .0082, .0056], bones: man(.51, .55, .515, .18, 1), lamps: [[.109, .67, .10, 1], [.157, .645, .07, .8], [.853, .67, .08, .9], [.923, .66, .10, 1], [.243, .68, .06, .7]], glow: CANDLE });
  tune('g_kuroda', { who: 'KURODA', cam: near(.505, .16, 1.50, 7), lids: [[.4930, .1385, .0072, .0052], [.5130, .1385, .0072, .0052]], mouth: [.5030, .1775, .0095, .0040], bones: man(.51, .5, .505, .16, 1, 1.8), lamps: [[.105, .70, .10, 1], [.19, .69, .08, .8], [.85, .67, .09, .9], [.935, .70, .11, 1], [.24, .64, .06, .7]], glow: [1, .42, .14, .36] });
  tune('g_men', { cam: [-.015, .01, 1.08, .015, .02, 1.16, 9], bones: [...man(.25, .6, .26, .42, .6), ...man(.79, .6, .78, .42, .6, 1.7)], lamps: [[.103, .68, .10, 1], [.154, .64, .09, .9], [.923, .67, .11, 1], [.85, .65, .06, .7]], glow: CANDLE });
})();
