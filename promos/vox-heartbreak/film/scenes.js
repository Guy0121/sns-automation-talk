/* vox-heartbreak, desk edition (docs/runbooks/vox-desk-spec.md). Theme: why heartbreak hurts, can you forget, is there a sex difference.
   Sources: Kross, Berman, Mischel, Smith & Wager (2011) PNAS "Social rejection shares somatosensory representations with physical pain"
   (40 people after an unwanted break-up; ex-partner photo vs heat on the forearm); Fisher, Brown, Aron, Strong & Mashek (2010)
   J Neurophysiol (15 rejected people still in love; VTA / ventral striatum, regions tied to cocaine craving); Koban, Kross, Woo, Ruzic &
   Wager (2017) J Neurosci (placebo nasal spray described as a painkiller reduced the pain of rejection); Morris, Reiber & Roman (2015)
   Evolutionary Behavioral Sciences (women reported more emotional and physical pain after a breakup and recovered more fully; 96 countries
   per press coverage). Not used: the "11 weeks" claim (sample size conflicts across sources). Diagrams are schematic. */
const { H, C, EO, EI, L, $ } = DESK;
const PR = n => `../build/print/${n}`;
const arr = (x0, y0, x1, y1, c = H.INK) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 16;
  return `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M${x1} ${y1}L${(x1 - h * Math.cos(a - .45)).toFixed(1)} ${(y1 - h * Math.sin(a - .45)).toFixed(1)}M${x1} ${y1}L${(x1 - h * Math.cos(a + .45)).toFixed(1)} ${(y1 - h * Math.sin(a + .45)).toFixed(1)}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`; };
const brain = (cx, cy, s, spot, id) => `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-120 20C-130-60-60-110 0-100C70-115 135-60 125 10C140 60 90 100 40 95C10 120-50 115-70 90C-115 95-140 60-120 20Z" fill="#EADBB8" stroke="${H.INK}" stroke-width="5"/>
  <path d="M-60-60C-40-30-70 0-40 20M20-80C10-40 50-20 30 20M70-40C60 0 90 20 70 50" fill="none" stroke="${H.INK}" stroke-width="3" opacity=".5"/>
  <g id="${id}" opacity="0"><circle cx="${spot[0]}" cy="${spot[1]}" r="30" fill="${H.RED}" opacity=".85"/><circle cx="${spot[0]}" cy="${spot[1]}" r="48" fill="none" stroke="${H.RED}" stroke-width="4"/></g></g>`;

DESK.define({
  paper: '../../vox-sky/generated-images/paper-bg.jpg',
  timing: 'timing.json',
  desk: [4, 2],
  hook: true,
  outro: { after: .25, dur: 1.9 },
  subs: ['失恋すると、なぜ胸が痛いのか。\n比喩ではありません。\n脳は、本当に痛がっています。',
    '2011年、アメリカの研究チームは、\n望まない別れを経験した40人に、\n元恋人の写真を見せ、脳を測りました。',
    '反応したのは、腕に熱い刺激を\n受けたときと同じ、\n体の痛みを感じる場所でした。',
    'さらに、振られても、\nまだ好きな15人の脳では、\nコカインを欲しがるときと同じ、\n報酬と渇望の回路が動いていました。',
    '失恋は、痛みであり、\n禁断症状に近いのです。',
    'では、忘れられるのか。2017年の実験では、\n失恋した人に、痛み止めだと言って\nただの鼻スプレーを使わせると、\n心の痛みまで軽くなりました。',
    '効くと信じることが、\n痛みを和らげたのです。',
    '男女差はあるのか。96か国の調査では、\n別れた直後の心と体の痛みは、\n女性のほうが強かった。',
    'ただし、より立ち直るのも女性。\n男性は、痛みは小さくても、\n長く引きずることがあると、\n研究者は述べています。',
    '失恋の痛みは、相手が、それだけ深く、\n自分の脳の一部になっていた、\nというしるしなのかもしれません。'],
  foot: '出典：Kross ら (2011, PNAS)、Fisher ら (2010, J Neurophysiol)、Koban ら (2017, J Neurosci)、Morris・Reiber・Roman (2015, Evolutionary Behavioral Sciences。96か国は報道による)<br>図は模式図。写真：AI生成イメージ（Gemini）を網点二色刷りに加工',
  scenes: [
    { line: 0, area: [0, 0], head: ['失恋すると、', 'なぜ<u>胸が痛い</u>？'], build(s) {
      s.piece(H.print(PR('rose.jpg'), 940, 900, { caption: '写真　AI生成イメージ' }), { x: 70, y: 450, rot: -1.5, at: .1, w: 940 });
      s.tape(420, 430, -6, .5, 170);
      s.piece(H.sticky([['比喩じゃない', 44, 700]], 420, 220, 'pink'), { x: 570, y: 1140, rot: 5, at: s.line(0, 2.6), mode: 'pop', w: 420 });
    } },
    { line: 1, area: [1, 0], head: ['脳は、', '<u>本当に痛がる</u>'], build(s) {
      s.piece(H.clipping({ id: 'krs', kicker: 'KROSS ET AL. · 2011', lines: ['Social rejection shares somatosensory', 'representations with physical pain'], underline: [50, 520, 1], note: 'PNAS · 望まない別れを経験した40人', h: 280, size: 32 }), { x: 100, y: 450, rot: 1.2, at: s.line(1, .05), w: 880 });
      s.tape(80, 430, -10, s.line(1, .4));
      const W = 900, Hh = 520;
      const inner = `${H.mono(40, 54, 'EX-PARTNER PHOTO vs HEAT ON THE ARM', { size: 16, ls: 3 })}${H.sans(W - 40, 54, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(140, 170, '元恋人の写真', { size: 32, anchor: 'middle', color: H.RED })}${H.sans(140, 380, '腕への熱い刺激', { size: 32, anchor: 'middle', color: H.TEAL })}
        ${arr(270, 170, 430, 240, H.RED)}${arr(270, 370, 430, 300, H.TEAL)}${brain(640, 270, 1.3, [-20, -40], 'kspot')}
        <g id="kt" opacity="0">${H.sans(640, 480, '同じ「体の痛み」の場所', { size: 32, anchor: 'middle', color: H.RED })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 90, y: 790, rot: -1, at: s.line(1, 3.0), w: W });
      s.show($('kspot'), s.line(2, .8), { sfx: 'pin' }); s.show($('kt'), s.line(2, 2.4));
    } },
    { line: 3, area: [2, 0], head: ['振られた脳は、', '<u>コカイン</u>と同じ'], build(s) {
      s.piece(H.clipping({ id: 'fsh', kicker: 'FISHER ET AL. · 2010', lines: ['Reward, addiction, and emotion', 'regulation systems associated', 'with rejection in love'], underline: [50, 330, 0], note: 'J Neurophysiol · 振られてもまだ好きな15人', h: 330, size: 32 }), { x: 100, y: 450, rot: -1.2, at: s.line(3, .05), w: 880 });
      s.tape(870, 430, 12, s.line(3, .4));
      s.draw($('fsh-u'), s.line(3, 2.4), .55);
      const W = 880, Hh = 440;
      const inner = `${H.mono(40, 50, 'REWARD & CRAVING', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${brain(300, 250, 1.1, [10, 30], 'fspot')}<g id="ft" opacity="0">${H.sans(560, 230, '報酬と渇望の回路', { size: 34, color: H.RED })}${H.sans(560, 290, '＝ コカインを欲しがる', { size: 30 })}${H.sans(560, 336, '　 ときと同じ', { size: 30 })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 860, rot: 1, at: s.line(3, 1.4), w: W });
      s.show($('fspot'), s.line(3, 4.2), { sfx: 'pin' }); s.show($('ft'), s.line(3, 5.0));
    } },
    { line: 4, area: [3, 0], head: ['失恋は、', '<u>禁断症状</u>'], build(s) {
      s.piece(H.stamp('禁断症状', H.RED, 130), { x: 160, y: 640, rot: -6, at: s.line(4, .3), mode: 'pop', w: 760 });
      s.piece(H.sticky([['痛み', 60], ['＋', 40, 700], ['渇望', 60]], 360, 360, 'pink'), { x: 360, y: 1000, rot: 4, at: s.line(4, 1.2), mode: 'pop', w: 360 });
    } },
    { line: 5, area: [3, 1], head: ['信じるだけで、', '<u>痛みが減る</u>'], build(s) {
      s.piece(H.clipping({ id: 'kbn', kicker: 'KOBAN ET AL. · 2017', lines: ['Frontal-brainstem pathways', 'mediating placebo effects', 'on social rejection'], underline: [50, 470, 1], note: 'J Neurosci · 失恋した40人', h: 330, size: 32 }), { x: 100, y: 450, rot: 1.2, at: s.line(5, .05), w: 880 });
      s.tape(80, 430, -10, s.line(5, .4));
      const W = 880, Hh = 400;
      const inner = `${H.mono(40, 50, 'PAIN OF REJECTION', { size: 17, ls: 4 })}${H.sans(W - 40, 50, '模式図', { anchor: 'end', size: 20, weight: 500 })}
        ${H.sans(330, 160, '「食塩水」と聞いた', { size: 28, anchor: 'end' })}<rect id="pb1" x="350" y="120" width="460" height="60" fill="${H.TEAL}"/>
        ${H.sans(330, 280, '「痛み止め」と聞いた', { size: 28, anchor: 'end', color: H.RED })}<rect id="pb2" x="350" y="240" width="300" height="60" fill="${H.RED}"/>
        ${H.sans(350, 360, '中身は、どちらも同じスプレー', { size: 28 })}`;
      s.piece(H.sheet(inner, W, Hh), { x: 100, y: 840, rot: -1, at: s.line(5, 3.0), w: W });
      s.grow($('pb1'), s.line(5, 5.4), .5); s.grow($('pb2'), s.line(5, 7.4), .5);
      s.piece(H.hand('効くと信じた分だけ', 42), { x: 300, y: 1290, rot: -3, at: s.line(6, .3), mode: 'write', dur: .7, shadow: false });
    } },
    { line: 7, area: [2, 1], head: ['別れた直後は、', '<u>女性</u>のほうが痛い'], build(s) {
      s.piece(H.clipping({ id: 'mrs', kicker: 'MORRIS · REIBER · ROMAN · 2015', lines: ['Quantitative Sex Differences', 'in Response to the Dissolution', 'of a Romantic Relationship'], underline: [50, 470, 0], note: 'Evolutionary Behavioral Sciences', h: 330, size: 32 }), { x: 100, y: 450, rot: -1.2, at: s.line(7, .05), w: 880 });
      s.tape(870, 430, 12, s.line(7, .4));
      s.piece(H.numeral({ label: '調査した国と地域', value: '0', unit: 'か国', note: '報道による', w: 460, h: 330, color: H.TEAL, id: 'mr96' }), { x: 90, y: 860, rot: -2, at: s.line(7, 1.6), w: 460 });
      s.count($('mr96'), { from: 0, to: 96, at: s.line(7, 1.8), dur: 1.2 });
      s.piece(H.sticky([['心も体も', 34, 700], ['女性 ＞ 男性', 46]], 380, 280), { x: 590, y: 900, rot: 5, at: s.line(7, 4.2), mode: 'pop', w: 380 });
    } },
    { line: 8, area: [1, 1], head: ['でも、長く引きずるのは', '<u>男性</u>'], build(s) {
      const W = 920, Hh = 600;
      const inner = `${H.mono(40, 54, 'PAIN OVER TIME', { size: 17, ls: 4 })}${H.sans(W - 40, 54, '模式図（数値なし）', { anchor: 'end', size: 20, weight: 500 })}
        <path d="M80 100V500H860" fill="none" stroke="${H.INK}" stroke-width="3"/>${H.sans(860, 540, '別れてからの時間', { size: 24, anchor: 'end' })}${H.sans(70, 90, '痛み', { size: 24 })}
        <path id="wf" d="M90 130C250 130 330 420 520 470S780 490 850 492" fill="none" stroke="${H.RED}" stroke-width="6" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <path id="mf" d="M90 290C300 300 500 330 650 350S800 370 850 375" fill="none" stroke="${H.TEAL}" stroke-width="6" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
        <g id="wt" opacity="0">${H.sans(230, 175, '女性：強く痛み、より立ち直る', { size: 28, color: H.RED })}</g><g id="mt" opacity="0">${H.sans(520, 320, '男性：弱くても長く残る', { size: 28, color: H.TEAL })}</g>`;
      s.piece(H.sheet(inner, W, Hh), { x: 80, y: 520, rot: 1, at: s.line(8, .05), w: W });
      s.tape(70, 502, -8, s.line(8, .4));
      s.draw($('wf'), s.line(8, .6), 1.1); s.show($('wt'), s.line(8, 1.4));
      s.draw($('mf'), s.line(8, 2.8), 1.1); s.show($('mt'), s.line(8, 3.6));
    } },
    { line: 9, area: [0, 1], head: ['結論、', '相手は<u>脳の一部</u>'], build(s) {
      s.piece(H.cover({ kicker: 'HEARTBREAK', lines: ['痛いのは、', '脳の一部を', '失ったから'], note: 'PAIN · CRAVING · PLACEBO · SEX DIFFERENCE' }), { x: 110, y: 420, rot: -2, at: s.line(9, .05), w: 860 });
      s.tape(450, 395, 4, s.line(9, .45), 170);
    } },
  ],
});
