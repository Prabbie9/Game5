/* The story as a script. Words live in dialogue.js; this file only says what happens when.
   g.shot(name)   cut or bleed to a painting          g.say(id, shot)  speak a line, optionally on a new shot
   g.choose(id)   timed choice -> 'A' 'B' 'C' or 'S' (silence, time ran out)
   g.duel(cfg)    a duel; only returns once it is won   s = saved state */
(function () {
  const AMB = {
    tree: { a_wind: .45 }, hall: { a_hall: .8 }, river: { a_river: .8, a_rain: .22, a_wind: .2 },
    village: { a_wind: .45, a_fire: .55 }, shrine: { a_rain: .7, a_wind: .28 },
    torch: { a_rain: .5, a_wind: .35, a_fire: .5 }, snow: { a_wind: .6, a_fire: .12 }
  };
  const CH = {};

  CH.prologue = async (g, s) => {
    g.amb(AMB.tree); g.flute('m_promise', .8);
    await g.shot('p_tree', { hold: 2.4 });
    await g.say('P01', 'p_aki'); await g.say('P02', 'p_ren'); await g.say('P03', 'p_aki');
    await g.say('P04', 'p_ren'); await g.say('P05', 'p_aki');
    await g.say('P06', 'p_hands'); await g.say('P07');
    await g.say('P08', 'p_tree'); await g.wait(.8);
    return 'hall';
  };

  CH.hall = async (g, s) => {
    g.amb(AMB.hall); g.flute('m_hall', .7, 1.5);
    await g.shot('h_wide', { hold: 1.2 }); await g.say('H00');
    await g.say('H01', 'h_kuroda'); await g.say('H02'); await g.say('H03', 'h_ren'); await g.say('H04', 'h_kuroda_c');
    g.fx('s_bell', .35); await g.say('H05', 'h_sword'); await g.say('H06');
    await g.say('H07', 'h_ren'); await g.say('H08', 'h_kuroda');
    await g.say('H09'); await g.say('H10', 'h_ren'); await g.say('H11', 'h_kuroda'); await g.say('H12', 'h_kuroda_c');
    s.c1 = await g.choose('C1', 'h_ren');
    if (s.c1 === 'A') { await g.say('H20', 'h_ren'); await g.say('H21', 'h_kuroda'); }
    else if (s.c1 === 'B') { await g.say('H30', 'h_ren'); await g.say('H31', 'h_kuroda_c'); await g.say('H32'); }
    else await g.say('H40', 'h_kuroda_c');
    await g.say('H50', 'h_kuroda'); await g.say('H51'); await g.shot('h_wide', { hold: 1.6 });
    return 'river';
  };

  CH.river = async (g, s) => {
    g.amb(AMB.river); g.flute('m_road', .7, 1);
    await g.shot('r_wide', { hold: 2.6 });
    await g.say('R01', 'r_hana'); await g.say('R02', 'r_ren'); await g.say('R03', 'r_hana'); await g.say('R04');
    s.c2 = await g.choose('C2', 'r_ren');
    if (s.c2 === 'A') { await g.say('R10', 'r_ren'); await g.trust('hana', 1); await g.say('R11', 'r_hana'); }
    else if (s.c2 === 'B') { await g.say('R20', 'r_ren'); await g.say('R21', 'r_hana'); }
    else if (s.c2 === 'C') { g.fx('s_draw', .5); await g.say('R30', 'r_ren'); await g.trust('hana', -2); await g.say('R31', 'r_hana'); await g.say('R32'); }
    else await g.say('R40', 'r_hana');
    await g.shot('r_cross', { hold: 2.2 }); await g.say('R50'); await g.say('R51'); await g.wait(.8);
    return 'village';
  };

  CH.village = async (g, s) => {
    g.amb(AMB.village); g.flute('m_ash', .7, .6);
    await g.shot('v_wide', { hold: 3 });
    await g.say('V01', 'v_arrow'); await g.say('V02', 'v_hana'); await g.say('V03', 'v_ren'); await g.say('V04', 'v_hana');
    g.stopFlute(); g.fx('s_draw', .7); await g.shot('v_guard', { hold: .8 });
    await g.say('V05'); await g.say('V06'); await g.say('V07', 'v_ren');
    return 'duel1';
  };
  CH.duel1 = async (g, s) => {
    g.amb(AMB.village);
    await g.duel({ stage: 'd_village', rival: 'guard', rounds: 4, window: 2.3, end: 1.9, teach: true, weather: 'ash' });
    return 'mercy';
  };
  CH.mercy = async (g, s) => {
    g.amb(AMB.village);
    await g.say('V20', 'v_knees'); await g.say('V21', 'v_ren'); await g.say('V22', 'v_knees');
    s.c3 = await g.choose('C3', 'v_knees');
    if (s.c3 === 'A') { await g.say('V30', 'v_ren'); await g.trust('hana', 1); await g.say('V31', 'v_knees'); await g.say('V32', 'v_ren'); }
    else if (s.c3 === 'B') { await g.slash(); await g.trust('hana', -1); await g.say('V35', 'v_hana'); }
    else { g.fx('s_step', .8); g.fx('s_step', .6, 1.1, .25); await g.say('V38', 'v_hana'); }
    g.flute('m_ash', .6);
    await g.say('V40', 'v_hana'); await g.say('V41', 'v_purse'); await g.say('V42'); await g.say('V43', 'v_hana');
    await g.say('V44', 'v_ren'); await g.say('V45', 'v_hana'); await g.say('V46', 'v_ren'); await g.wait(.5);
    return 'shrine';
  };

  CH.shrine = async (g, s) => {
    g.amb(AMB.shrine); g.flute('m_shrine', .7, 1);
    await g.shot('s_wide', { hold: 3 });
    await g.say('A01', 's_aki'); await g.say('A02', 's_ren'); await g.say('A03', 's_aki'); await g.say('A04', 's_ren');
    g.stopFlute(); g.fx('s_draw', .8); await g.say('A05', 's_aki_c');
    return 'duel2';
  };
  CH.duel2 = async (g, s) => {
    g.amb(AMB.shrine);
    await g.duel({ stage: 'd_shrine', rival: 'aki', rounds: 5, window: 1.9, end: 1.45, first: 'low', weather: 'rain', talk: { 1: ['A06', 'A07'] } });
    return 'open';
  };
  CH.open = async (g, s) => {
    g.amb(AMB.shrine); s.told = false;
    s.c4 = await g.choose('C4', 's_aki');
    g.meter('aki');
    if (s.c4 === 'A') { await g.slash(); await g.shot('s_struck', { cut: true }); await g.trust('aki', -2); await g.say('A10'); await g.say('A11', 's_ren'); await g.say('A12', 's_struck'); }
    else if (s.c4 === 'B') { await g.trust('aki', 1); await g.say('A20', 's_aki'); await g.say('A21', 's_ren'); }
    else if (s.c4 === 'C') { g.fx('s_laydown', .4); await g.shot('s_throat'); await g.trust('aki', 2); await g.say('A30'); await g.say('A31', 's_ren_c'); }
    else { await g.say('A38', 's_aki'); await g.say('A39', 's_ren'); }
    return 'truth';
  };
  CH.truth = async (g, s) => {
    g.amb(AMB.shrine);
    await g.say('A40', 's_hana');
    await g.say({ A: 'A41a', B: 'A41b', C: 'A41c', S: 'A41d' }[s.c2]); await g.say({ A: 'A42a', B: 'A42b', S: 'A42c' }[s.c3]);
    const h = s.hana; if (h) await g.trust('told', h);
    await g.say(h > 0 ? 'A43a' : h < 0 ? 'A43b' : 'A43c', 's_aki_c');
    await g.say('A44');
    if (s.c1 === 'B') { await g.say('A45a', 's_ren'); await g.trust('aki', 1); await g.say('A46a', 's_aki_c'); }
    else { await g.say('A45b', 's_ren'); await g.say('A46b', 's_aki_c'); }
    g.flute('m_shrine', .55, .5); g.fx('s_paper', .7);
    await g.say('A50', 's_two'); await g.say('A51', 's_letter'); await g.say('A52', 's_ren_c'); await g.say('A53', 's_aki_c');
    await g.say('A54', 's_two'); await g.say('A55', 's_aki_c'); await g.say('A56', 's_gate'); await g.say('A57', 's_ren_c'); await g.say('A58', 's_aki_c');
    await g.say('A60', 's_two');
    s.c5 = await g.choose('C5', 's_ren_c');
    if (s.c5 === 'A') { await g.say('A61', 'p_hands'); await g.say('A62', 's_ren_c'); await g.trust('aki', 2); await g.say('A63', 's_aki_c'); }
    else if (s.c5 === 'B') { await g.say('A65', 's_ren_c'); await g.trust('aki', -1); await g.say('A66', 's_aki_c'); }
    else if (s.c5 === 'C') { await g.say('A68', 's_ren_c'); await g.trust('aki', -2); await g.say('A69', 's_aki_c'); }
    else { await g.trust('aki', -1); await g.say('A70', 's_aki_c'); }
    return 'torches';
  };

  const NEED = 3;
  function refusal(s) {                                 // the worst thing Ren did, as far as Aki knows
    return s.c4 === 'A' ? 'X01' : s.c5 === 'C' ? 'X02' : s.c2 === 'C' ? 'X03' : s.c3 === 'B' ? 'X04' : (s.c5 === 'B' || s.c5 === 'S') ? 'X05' : 'X06';
  }
  CH.torches = async (g, s) => {
    g.amb(AMB.torch); g.stopFlute(); g.meter('aki'); g.fx('s_flame', .7);
    await g.shot('t_torch', { hold: 1.2 }); g.fx('s_drum', .5);
    await g.say('T01'); await g.say('T02', 't_ren'); await g.say('T03', 't_aki'); await g.say('T04'); await g.say('T05', 't_ren');
    await g.say('T06', 's_hana'); g.fx('s_drum', .5); await g.say('T07', 't_aki');
    let c = await g.choose('C6', 't_ren');
    if (c === 'C' && s.trust >= NEED) return 'together';
    if (c === 'C') { await g.say(refusal(s), 't_aki'); await g.say('X10'); }
    if (c === 'S') await g.say('T10', 't_aki');
    if (c === 'C' || c === 'S') { g.fx('s_drum', .7); c = await g.choose('C6b', 't_ren'); }
    return c === 'A' ? 'obey' : 'escape';
  };

  CH.obey = async (g, s) => {
    g.amb(AMB.torch); await g.say('O01', 't_ren'); await g.say('O02', 't_aki'); return 'duelObey';
  };
  CH.duelObey = async (g, s) => {
    g.amb(AMB.torch);
    await g.duel({ stage: 'd_torch', rival: 'aki', rounds: 5, window: 1.75, end: 1.3, weather: 'rain', last: { say: 'O03', dir: 'low' } });
    return 'obeyEnd';
  };
  CH.obeyEnd = async (g, s) => {
    g.amb({ a_rain: .6, a_wind: .25 }); g.fx('s_drop', .6);
    await g.shot('o_fall', { hold: 1.6 }); await g.say('O04'); await g.wait(1.6);
    g.fx('s_flame', .8); await g.shot('o_burn', { hold: 3.6 });
    g.amb(AMB.hall); g.flute('m_obey', .75, .5); await g.shot('h_wide', { hold: 1.8 });
    await g.say('O10', 'h_kuroda'); await g.say('O11', 'o_ren'); await g.say('O12', 'h_kuroda_c'); await g.say('O13', 'o_ren'); await g.say('O14', 'h_kuroda');
    if (s.c3 !== 'B') await g.say('O15');
    await g.say('O16', 'h_sword'); await g.say('O17', 'h_kuroda_c');
    await g.choose('C7', 'o_ren'); await g.say('O18', 'o_ren'); await g.wait(.6);
    return g.ending('Obey', 'o_fall');
  };

  CH.escape = async (g, s) => {
    g.amb(AMB.torch); await g.say('E01', 't_ren'); await g.say('E02', 't_aki'); await g.say('E03', 't_ren'); await g.say('E04', 't_aki'); await g.say('E05', 't_ren');
    await g.shot('e_boat', { hold: 2.6 }); return 'duelEscape';
  };
  CH.duelEscape = async (g, s) => {
    g.amb(AMB.torch);
    await g.duel({ stage: 'd_torch', rival: 'guard', waves: 3, rounds: 6, window: 1.7, end: 1.2, weather: 'rain' });
    return 'escapeEnd';
  };
  CH.escapeEnd = async (g, s) => {
    g.amb(AMB.snow); g.flute('m_escape', .8, .8);
    await g.shot('e_snow', { hold: 1.2 }); await g.say('E10'); await g.say('E11'); await g.say('E12', 'e_ren0');
    await g.shot('e_fruit', { hold: 2.2 }); await g.say('E13'); await g.say('E14', 'e_ren'); await g.say('E15'); await g.shot('e_fruit', { hold: 1.8 });
    return g.ending('Escape', 'e_snow');
  };

  CH.together = async (g, s) => {
    g.amb(AMB.torch); g.flute('m_road', .5); await g.say('G01', 't_ren'); await g.say('G02', 't_aki'); await g.say('G03'); await g.say('G04', 's_hana');
    g.stopFlute(3); g.amb(AMB.hall); g.fx('s_drum', .6);
    await g.shot('g_enter', { hold: 2.8 });
    await g.say('G10', 'h_kuroda'); await g.say('G11', 'g_aki'); await g.say('G12'); await g.shot('g_men', { hold: 1.4 });
    await g.say('G13', 'h_kuroda_c'); await g.say('G14', 'g_ren'); g.fx('s_draw', .8); await g.say('G15', 'g_kuroda');
    return 'duelKuroda';
  };
  CH.duelKuroda = async (g, s) => {
    g.amb(AMB.hall);
    await g.duel({ stage: 'd_hall', rival: 'kuroda', rounds: 6, window: 1.7, end: 1.2, feints: true, weather: 'smoke' });
    return 'togetherEnd';
  };
  CH.togetherEnd = async (g, s) => {
    g.amb(AMB.hall);
    await g.say('G20', 'h_kuroda_c'); await g.say('G21', 'g_ren'); g.fx('s_laydown', .5); await g.shot('g_sword', { hold: 1.6 });
    await g.say('G22', 'g_kuroda'); await g.shot('g_men', { hold: 1.4 });
    if (s.c3 === 'B') await g.say('G23b', 'g_steward'); else await g.say('G23a', 'g_guard');
    g.fx('s_laydown', .9); await g.shot('g_floor', { hold: 3 });
    g.amb(AMB.tree); g.flute('m_promise', .9, .5); await g.shot('g_tree', { hold: 1 }); await g.say('G30');
    await g.say('G31'); await g.say('G32'); await g.say('G33', 'g_two'); await g.say('G34'); await g.wait(1.2);
    return g.ending('Together', 'g_tree');
  };

  window.STORY = { chapters: CH, first: 'prologue', need: NEED, refusal,
    fresh: () => ({ trust: 0, hana: 0, meter: null, c1: null, c2: null, c3: null, c4: null, c5: null }) };
})();
