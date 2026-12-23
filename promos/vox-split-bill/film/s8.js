// s8.js — line 8 of vox-split-bill (builder B). L8 (home plaza, the loop): だから割り勘の前に — the camera whips home to the hero, a bill (a plain paper card, no
//   amounts) pops beside him; 一言 — he raises his hand first (the bill leaves) and 自分の分だけにしませんか — his speech bubble pops with the sentence;
//   言ってみて — one of the diners pops in beside him, nods twice and raises a hand too; then the diner pops out, the hero lowers his hand and
//   blends back into W.hero.idle, and the camera glides back onto W.cam.CAM0 exactly at D (W.beats.home) so the last frame flows into frame 0.
// Nothing of this scene exists in the last ~1.2 s: bubble leaves at tOut, the diner pops out at tGone, the hero override ends at tIdle (< D - 1.25).
// Rules (API.md §Scene rules): times from S.L / S.kw (W.kwOr), snapped with S.q; camera keys only inside [A, Z]; every hit has an S.sfx.
window.GLYPHS = (window.GLYPHS || []).concat([]);
window.SCENES = window.SCENES || [];
window.SCENES.push({
  name: 's8', lines: [8],
  build(S, W) {
    const N = 8;
    const w = W.win(N), { A, Z, i } = w, L = S.L, D = S.D, B = S.B, q = S.q;
    const { E, clamp, lerp, seg, pulse, hop } = W;
    const isl = W.ISL[w.isl], H = W.hex, YR = isl.yaw * Math.PI / 180;
    const kq = (word, fb, div = 4, n = 0) => q(W.kwOr(i, word, fb, n), div);
    const at = (u, v, h = 0) => W.loc(isl, u, v, h);
    const hero = W.hero;

    // ---- times (all from the narration)
    const tBill = Math.max(A + 0.5, kq('割り勘の前', L[i].t0 + 0.4));        // the bill pops beside him
    const tHand = Math.max(tBill + B, kq('一言', tBill + 1) - 0.25);        // his hand goes up first
    const tSay = Math.max(tHand + B / 2, kq('自分の分だけ', tHand + 0.4, 8)); // 自分の分だけにしませんか: the bubble
    const tPeg = Math.max(tSay + B, kq('言ってみて', tSay + 2.2));           // 言ってみて: a diner pops in beside him
    const tOut = q(L[i].t1 + 0.2, 4);                                        // the bubble leaves
    const tGone = Math.max(tPeg + 1.1, q(L[i].t1 + 0.45, 4));                // the diner pops out
    const tLow = tGone + B / 2;                                              // his hand comes down
    const tIdle = Math.min(tLow + 0.7, D - 0.8);                             // fully back in W.hero.idle (the camera's final glide starts at D - 1.25)

    // ---- camera: whip home to a close, slightly wider framing than CAM0, drift, then home onto CAM0 exactly at D
    const C8 = { yaw: 4, pitch: 14, d: 10.4, f: 1750, tx: 0.45, ty: 1.75, tz: 0, roll: 0 };
    W.cam.key(A, C8, 0.6, 'inOutCubic'); S.sfx('whoosh', A, { dur: 0.6, pitch: 1, gain: 0.8 });
    W.cam.orbit(A + 0.6, D - 1.3, 4, 0.4);
    W.beats.home();                                                          // KEEP: the last frame must equal frame 0 (the loop)

    // ---- the bill: a plain paper card floating on his left (no amounts), pops in, leaves when his hand goes up
    W.add({ a: tBill - 0.05, b: tHand + 0.3, isl: w.isl, at: at(-1.9, 0.5, 2.4),
      draw: (g, t) => { const u = t - tBill, k = E.outBack(seg(t, tBill, tBill + 0.25), 2.2) * (1 - E.inBack(seg(t, tHand, tHand + 0.2), 1.6)); if (k < 0.02) return;
        W.draw.card(g, at(-1.9, 0.5, 2.5 + 0.06 * Math.sin(u * 3)), { w: 1.15 * k, h: 1.6 * k, yaw: 8, pitch: -6, roll: -7 + 2 * Math.sin(u * 2.2), col: H('#FFFBEA') }); } });
    S.sfx('bub', tBill, { note: 'D6', gain: 0.5 }); W.cam.punch(tBill, 0.01, 0.1);
    S.sfx('swish', tHand, { gain: 0.3, pitch: -1 });

    // ---- the hero: look at the bill, raise a hand (first), speak, glance at the diner, grin; then blend back into idle
    const dm = W.pegDims({ y: 0, s: hero.peg.s }, hero.peg), s = hero.peg.s, HD = dm.head;
    const kHand = t => E.outBack(clamp(seg(t, tHand, tHand + 0.24)), 2.0) * (1 - E.inOutCubic(seg(t, tLow, tLow + 0.3)));
    hero.override(A + 0.3, tIdle, (t, base) => {
      const st = Object.assign({}, base);
      const kb = E.inOutCubic(seg(t, A + 0.3, A + 0.55)) * (1 - E.inOutCubic(seg(t, tIdle - 0.35, tIdle)));        // overall blend in / out
      const kp = E.outCubic(seg(t, tPeg, tPeg + 0.3)) * (1 - E.inOutCubic(seg(t, tGone, tGone + 0.3)));            // turn toward the diner
      if (kb <= 0.001) return st;
      if (t < tHand) { st.look = lerp(st.look || 0, 0.15, kb); st.yaw = base.yaw - 0.3 * kb * (1 - E.inOutCubic(seg(t, tHand - 0.2, tHand))); }   // eyes on the bill
      const kh = kHand(t);
      if (kh > 0.001) { const r1 = W.restHand(st, hero.peg, 1), p = W.local(st, 0.5 * s * 0.85, HD + 0.42 * s, 0.05 * s), k = clamp(kh, 0, 1.12);
        st.hands = [null, [lerp(r1[0], p[0], k), lerp(r1[1], p[1], k), lerp(r1[2], p[2], k)]]; st.y += hop(t - tHand, 0.28, 0.22) * 0.8; }
      if (t >= tSay) { st.mouth = 'grin'; st.eyes = 'dot'; }
      if (kp > 0.001) { st.yaw = lerp(st.yaw, base.yaw + 0.42, kp); st.eyes = 'happy'; st.mouth = 'grin'; }
      // blend the whole state back to idle at both ends (numbers only; hands / expressions switch by the weights above)
      st.x = lerp(base.x, st.x, kb); st.y = lerp(base.y, st.y, kb); st.yaw = lerp(base.yaw, st.yaw, kb);
      if (kb < 0.5) { st.eyes = base.eyes; st.mouth = base.mouth; st.look = base.look; }
      return st;
    });
    S.sfx('boing', tHand, { gain: 0.5 }); W.cam.punch(tHand, 0.012, 0.1);

    // ---- the sentence: a speech bubble over his head
    W.beats.say('自分の分だけにしませんか', { a: tSay, b: tOut, at: at(0.1, 0, 3.15), style: 'bubble', size: 56, dy: -6 });
    S.sfx('glance', tSay + 1.125, { pitch: 3, gain: 0.3 }); S.sfx('glance', tSay + 1.625, { pitch: 5, gain: 0.3 });

    // ---- one diner pops in beside him on 言ってみて, nods twice, raises a hand, pops out again before the loop
    const DS = 1.15, pegSpec = W.sb.diner(2), pb = at(2.0, 0.4, 0);
    const pegHand = t => E.outBack(clamp(seg(t, tPeg + 0.25, tPeg + 0.5)), 2.0) * (1 - E.inOutCubic(seg(t, tGone - 0.2, tGone)));
    W.person(pegSpec, t => {
      if (t < tPeg || t > tGone + 0.45) return null;
      const u = t - tPeg, ko = E.inBack(clamp(seg(t, tGone, tGone + 0.3)), 1.6);
      const st = { x: pb[0], y: isl.y + hop(u, 0.28, 0.4) + hop(t - (tPeg + 0.625), 0.26, 0.12) + hop(t - (tPeg + 1.0), 0.26, 0.12), z: pb[2], floorY: isl.y, yaw: YR - 0.3, s: DS * Math.max(0.001, E.outElastic(clamp(u / 0.5), 0.4)) * (1 - ko), eyes: 'happy', mouth: 'grin' };
      const kh = pegHand(t);
      if (kh > 0.001) { const r1 = W.restHand(st, pegSpec, 1), pp = W.local(st, 0.5 * DS, W.pegDims({ y: 0, s: DS }, pegSpec).head + 0.3 * DS, 0.05 * DS), k = clamp(kh, 0, 1.12);
        st.hands = [null, [lerp(r1[0], pp[0], k), lerp(r1[1], pp[1], k), lerp(r1[2], pp[2], k)]]; }
      return st;
    }, { a: tPeg - 0.1, b: tGone + 0.6, isl: w.isl });
    S.sfx('bub', tPeg, { note: 'G5', gain: 0.55 }); W.burst({ t: tPeg, at: pb, kind: 'dust', n: 4, r: 0.8, isl: w.isl });
    S.sfx('sel', tPeg + 0.625, { pitch: 2, gain: 0.45 }); S.sfx('sel', tPeg + 1.0, { pitch: 4, gain: 0.45 });
    S.sfx('lift', tPeg + 0.25, { gain: 0.45 }); S.sfx('sparkle', tPeg + 0.375, { gain: 0.3 });
    W.burst({ t: tPeg + 0.375, at: [pb[0], pb[1] + 2.4, pb[2]], kind: 'sparkle', n: 8, r: 1.0, isl: w.isl });
    S.sfx('coin_poof', tGone, { gain: 0.45 }); W.burst({ t: tGone + 0.12, at: [pb[0], pb[1] + 0.6, pb[2]], kind: 'poof', n: 6, r: 0.9, isl: w.isl });
  },
});

/* =====================================================================  RECIPES (copy into build above; each works on its own)
// ---- R12. Loop ending to the opening shot
//      seen in: vox-loss s678.js ~391 (W.cam.key(tCam, W.cam.CAM0, D - tCam, 'inOutSine')); vox-obey s5678.js L8 (hero blends back into idle before D)
    W.beats.home({ dur: 1.25 });       // = W.cam.key(D - 1.25, W.cam.CAM0, 1.25, 'inOutSine'): no orbit / add / shake after D - 1.25
    // the hero must be back in W.hero.idle(t) at D: end every W.hero.override before D - 0.3 (W.beats.hero blends out by itself);
    // nothing new may appear in the last ~0.5 s; the 'outro' cue (FILM.music) ends on the chord that starts the intro.
    // Check: python3 promos/studio/make.py sheet <slug> 0,<D - 0.02>: the two frames must look the same (vox-obey: mean diff 1.8/255).
*/
