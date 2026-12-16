/* lab-swipe: flat-vector portrait generator (original characters, card space 860x970).
   PORTRAITS.defs() -> SVG <defs> markup with, for each person i: #bg{i} (backdrop), #ps{i} (person), #cell{i} (mini card for the mosaic). */
window.PORTRAITS = (function () {
  const SKIN = [['#FBDCC8', '#EBB89C'], ['#F4C7A6', '#DDA07B'], ['#E1AC81', '#C5895E'], ['#BF8661', '#9F6844'], ['#8E5D3F', '#6F4429'], ['#FFE6D6', '#F0C3AA']];
  const INK = '#2A1D2E';
  const people = [
    { name: 'ミオ', age: 26, skin: 0, hair: 'bob', hc: '#3B2630', cloth: '#F4B740', clothD: '#D3921C', collar: 'crew', acc: ['hoops'], eyes: 'dot', mouth: 'smile', bg: ['#FFD5B8', '#FF8FAB'], tags: ['カフェ巡り', '映画'], compat: 96 },
    { name: 'レン', age: 28, skin: 2, hair: 'quiff', hc: '#1F1A26', cloth: '#4E7BEA', clothD: '#3459B8', collar: 'v', acc: [], eyes: 'dot', mouth: 'open', bg: ['#A7D3FF', '#B9A6FF'], tags: ['キャンプ', '料理'], compat: 97 },
    { name: 'ハルカ', age: 25, skin: 5, hair: 'long', hc: '#6B3A26', cloth: '#FFFFFF', clothD: '#DCD5EC', collar: 'crew', acc: ['flower'], eyes: 'happy', mouth: 'open', bg: ['#9FF0D5', '#45C2BC'], tags: ['読書', '散歩'], compat: 98 },
    { name: 'ソラ', age: 29, skin: 4, hair: 'curly', hc: '#1E1622', cloth: '#FF7A59', clothD: '#DB5034', collar: 'hoodie', acc: ['stud'], eyes: 'dot', mouth: 'smile', bg: ['#FFE48A', '#FFA94C'], tags: ['音楽', 'サウナ'], compat: 95 },
    { name: 'ユウ', age: 27, skin: 1, hair: 'crop', hc: '#2B2230', cloth: '#3FA37C', clothD: '#2A7D5C', collar: 'turtle', acc: ['glasses'], eyes: 'dot', mouth: 'smile', bg: ['#D9C8FF', '#8FA8FF'], tags: ['美術館', 'コーヒー'], compat: 99 },
    { name: 'アオイ', age: 24, skin: 0, hair: 'bun', hc: '#E77FA6', cloth: '#2A2540', clothD: '#17132A', collar: 'crew', acc: ['hoops'], eyes: 'lash', mouth: 'smile', bg: ['#8FE8E0', '#5AA8FF'], tags: ['ダンス', '旅行'], compat: 97 },
    { name: 'カイ', age: 30, skin: 3, hair: 'beanie', hc: '#2A2026', hat: '#FF6B6B', cloth: '#FFB547', clothD: '#DB8C1F', collar: 'crew', acc: ['phones'], eyes: 'happy', mouth: 'open', bg: ['#A0E3FF', '#FFB3D1'], tags: ['フェス', '写真'], compat: 96 },
    { name: 'サキ', age: 26, skin: 2, hair: 'pony', hc: '#4A2A20', cloth: '#F7F3EE', clothD: '#DCD3C8', stripe: '#3B5BDB', collar: 'crew', acc: ['stud'], eyes: 'lash', mouth: 'smile', bg: ['#E2CCFF', '#FFC0A0'], tags: ['ヨガ', 'パン屋'], compat: 98 },
    { name: 'ナツキ', age: 28, skin: 4, hair: 'bob', hc: '#2F3A7A', cloth: '#FFD84D', clothD: '#E0B225', collar: 'v', acc: ['hoops'], eyes: 'happy', mouth: 'smile', bg: ['#FFB8C9', '#FF9A5A'], tags: ['ゲーム', '犬'], compat: 97 },
    { name: 'リク', age: 27, skin: 1, hair: 'quiff', hc: '#5A3524', cloth: '#EDEFF7', clothD: '#C4CADF', collar: 'shirt', acc: [], eyes: 'dot', mouth: 'smile', bg: ['#9EC5FF', '#8EEBC2'], tags: ['ランニング', '映画'], compat: 99 },
    { name: 'メイ', age: 25, skin: 3, hair: 'long', hc: '#1F1620', cloth: '#B78CFF', clothD: '#8F63DB', collar: 'v', acc: ['hoops'], eyes: 'lash', mouth: 'open', bg: ['#FFE0A3', '#FF9FB8'], tags: ['ネイル', '韓国料理'], compat: 98 },
    { name: 'タク', age: 29, skin: 0, hair: 'crop', hc: '#C08547', cloth: '#2F4A7A', clothD: '#1F3358', collar: 'hoodie', acc: [], eyes: 'happy', mouth: 'smile', bg: ['#B8F5E1', '#7FC8FF'], tags: ['釣り', '映画'], compat: 96 },
    { name: 'ノア', age: 26, skin: 5, hair: 'pony', hc: '#E3B04B', cloth: '#FF8FB1', clothD: '#E06A92', collar: 'crew', acc: ['glasses'], eyes: 'dot', mouth: 'smile', bg: ['#C8D4FF', '#F0B8FF'], tags: [], compat: 97 },
    { name: 'ジン', age: 31, skin: 4, hair: 'crop', hc: '#141018', cloth: '#FFFFFF', clothD: '#D5D9E6', collar: 'shirt', acc: ['glasses'], eyes: 'dot', mouth: 'open', bg: ['#FFC9A8', '#FFE8A3'], tags: [], compat: 99 },
    { name: 'ルカ', age: 24, skin: 1, hair: 'curly', hc: '#6B3A26', cloth: '#5BC8A8', clothD: '#3BA084', collar: 'crew', acc: ['flower'], eyes: 'lash', mouth: 'smile', bg: ['#FFD0E0', '#C9B8FF'], tags: [], compat: 98 },
    { name: 'ケイ', age: 28, skin: 2, hair: 'beanie', hc: '#2A2026', hat: '#3B5BDB', cloth: '#FF6B6B', clothD: '#D94A4A', collar: 'turtle', acc: [], eyes: 'dot', mouth: 'smile', bg: ['#B2F0FF', '#FFF0A8'], tags: [], compat: 97 },
  ];

  // ---- hair (head centre 430,420; rx 116, ry 138)
  function hair(p) {
    const c = p.hc;
    let back = '', front = '';
    switch (p.hair) {
      case 'bob':
        back = `<path d="M288 440 C284 318 350 258 430 258 C510 258 576 318 572 440 L578 604 Q430 634 282 604 Z" fill="${c}"/>`;
        front = `<path d="M302 488 C290 330 356 266 430 266 C504 266 570 330 558 488 C552 440 546 410 538 396 Q490 408 456 392 Q404 410 322 396 C314 410 306 440 302 488 Z" fill="${c}"/>
          <path d="M360 300 C390 284 430 280 470 288" stroke="#fff" stroke-opacity=".16" stroke-width="12" fill="none" stroke-linecap="round"/>`;
        break;
      case 'long':
        back = `<path d="M278 430 C270 296 350 248 430 248 C510 248 590 296 582 430 C588 540 600 650 614 770 Q566 800 522 778 L338 778 Q294 800 246 770 C260 650 272 540 278 430 Z" fill="${c}"/>`;
        front = `<path d="M300 500 C280 330 360 256 442 260 C522 264 574 330 562 476 C550 424 532 394 502 378 C462 362 420 394 380 414 C350 428 322 454 300 500 Z" fill="${c}"/>
          <path d="M300 470 C288 560 300 650 276 740 Q322 716 334 648 C344 586 334 524 322 466 Z" fill="${c}"/>
          <path d="M392 300 C430 280 480 284 520 304" stroke="#fff" stroke-opacity=".16" stroke-width="12" fill="none" stroke-linecap="round"/>`;
        break;
      case 'crop':
        front = `<path d="M306 446 C296 330 356 272 432 272 C508 272 568 330 556 446 C550 408 540 384 524 374 C482 360 420 372 372 362 C344 372 316 402 306 446 Z" fill="${c}"/>
          <path d="M310 440 L304 488 Q314 486 318 446 Z M552 440 L558 488 Q546 486 544 446 Z" fill="${c}"/>`;
        break;
      case 'quiff':
        front = `<path d="M306 446 C294 342 330 280 382 264 C414 232 488 230 526 256 C566 284 570 364 556 446 C550 408 538 384 520 372 C490 354 440 368 400 358 C360 366 320 398 306 446 Z" fill="${c}"/>
          <path d="M310 440 L304 486 Q314 484 318 446 Z M552 440 L558 486 Q546 484 544 446 Z" fill="${c}"/>
          <path d="M400 268 C440 250 490 254 516 274" stroke="#fff" stroke-opacity=".18" stroke-width="10" fill="none" stroke-linecap="round"/>`;
        break;
      case 'curly': {
        let s = `<ellipse cx="430" cy="340" rx="172" ry="126" fill="${c}"/>`;
        for (let k = 0; k <= 10; k++) {
          const a = Math.PI * (1 + k / 10), x = 430 + 168 * Math.cos(a), y = 372 + 150 * Math.sin(a);
          s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(54 + (k % 3) * 8)}" fill="${c}"/>`;
        }
        s += `<circle cx="276" cy="440" r="48" fill="${c}"/><circle cx="584" cy="440" r="48" fill="${c}"/>`;
        back = s;
        let f = '';
        for (let k = 0; k < 7; k++) f += `<circle cx="${334 + k * 32}" cy="${336 + Math.abs(3 - k) * 7}" r="${30 + (k % 2) * 6}" fill="${c}"/>`;
        front = f;
        break;
      }
      case 'bun':
        back = `<circle cx="430" cy="258" r="60" fill="${c}"/><path d="M300 444 C292 330 356 280 430 280 C504 280 568 330 560 444 L556 474 L304 474 Z" fill="${c}"/>`;
        front = `<path d="M304 474 C294 340 356 284 430 284 C504 284 566 340 556 474 C548 412 502 368 432 360 C362 368 314 412 304 474 Z" fill="${c}"/>
          <path d="M318 430 C312 470 316 510 306 540" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>
          <path d="M404 230 C420 216 446 216 462 230" stroke="#fff" stroke-opacity=".2" stroke-width="8" fill="none" stroke-linecap="round"/>`;
        break;
      case 'pony':
        back = `<path d="M536 320 C624 352 656 486 636 626 C624 696 594 726 572 706 C604 606 592 470 526 398 Z" fill="${c}"/>`;
        front = `<path d="M306 456 C296 340 356 282 430 282 C504 282 564 340 554 456 C540 404 492 362 430 358 C370 362 322 404 306 456 Z" fill="${c}"/>
          <circle cx="548" cy="350" r="16" fill="#FF6B8A"/>`;
        break;
      case 'beanie':
        back = `<path d="M304 430 L298 492 Q312 488 318 440 Z M556 430 L562 492 Q548 488 542 440 Z" fill="${c}"/>`;
        front = `<path d="M294 414 C288 296 356 240 430 240 C504 240 572 296 566 414 Z" fill="${p.hat}"/>
          <rect x="284" y="372" width="292" height="64" rx="30" fill="${p.hat}"/><rect x="284" y="372" width="292" height="64" rx="30" fill="#000" fill-opacity=".14"/>
          ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => `<line x1="${318 + k * 28}" y1="382" x2="${318 + k * 28}" y2="426" stroke="#000" stroke-opacity=".12" stroke-width="6" stroke-linecap="round"/>`).join('')}
          <circle cx="430" cy="236" r="26" fill="${p.hat}"/><path d="M360 290 C390 266 440 262 480 272" stroke="#fff" stroke-opacity=".2" stroke-width="10" fill="none" stroke-linecap="round"/>`;
        break;
    }
    return { back, front };
  }

  function torso(p) {
    const c = p.cloth;
    let s = `<path d="M116 970 C132 800 214 704 336 672 Q430 702 524 672 C646 704 728 800 744 970 Z" fill="${c}"/>`;
    if (p.stripe) for (let k = 0; k < 6; k++) s += `<path d="M${130 - k * 4} ${770 + k * 40} L${730 + k * 4} ${770 + k * 40}" stroke="${p.stripe}" stroke-width="14" stroke-opacity=".85"/>`;
    s += `<path d="M604 690 C684 732 728 824 744 970 L652 970 C648 852 628 764 604 690 Z" fill="#000" fill-opacity=".1"/>`;
    return s;
  }

  function collar(p) {
    const d = p.clothD;
    let s = '';
    switch (p.collar) {
      case 'crew': s += `<path d="M344 672 Q430 742 516 672 Q430 716 344 672 Z" fill="${d}"/>`; break;
      case 'v': s += `<path d="M360 668 L430 772 L500 668 Z" fill="${SKIN[p.skin][1]}"/><path d="M352 666 L430 784 L508 666" stroke="${d}" stroke-width="14" fill="none" stroke-linejoin="round"/>`; break;
      case 'turtle': s += `<path d="M374 600 L486 600 L496 694 Q430 720 364 694 Z" fill="${d}"/><path d="M372 640 Q430 656 488 640 M370 668 Q430 686 490 668" stroke="#000" stroke-opacity=".12" stroke-width="5" fill="none"/>`; break;
      case 'hoodie': s += `<path d="M300 690 C330 640 530 640 560 690 C540 730 470 748 430 748 C390 748 320 730 300 690 Z" fill="${d}"/><path d="M344 676 Q430 736 516 676 Q430 716 344 676 Z" fill="${SKIN[p.skin][1]}"/><path d="M402 726 L398 830 M458 726 L462 830" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`; break;
      case 'shirt': s += `<path d="M352 664 L430 740 L396 772 L330 690 Z M508 664 L430 740 L464 772 L530 690 Z" fill="${d}"/><path d="M430 742 L430 970" stroke="${d}" stroke-width="6"/><circle cx="430" cy="800" r="7" fill="${d}"/><circle cx="430" cy="870" r="7" fill="${d}"/>`; break;
    }
    return s;
  }

  function face(p) {
    let s = '';
    if (p.eyes === 'happy') s += `<path d="M370 440 Q388 420 406 440 M454 440 Q472 420 490 440" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    else {
      s += `<ellipse cx="388" cy="436" rx="11" ry="14" fill="${INK}"/><ellipse cx="472" cy="436" rx="11" ry="14" fill="${INK}"/><circle cx="392" cy="430" r="4" fill="#fff"/><circle cx="476" cy="430" r="4" fill="#fff"/>`;
      if (p.eyes === 'lash') s += `<path d="M378 431 L366 428 M482 431 L494 428" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    }
    s += `<path d="M366 402 Q388 390 410 398 M450 398 Q472 390 494 402" stroke="${p.hair === 'beanie' ? p.hc : p.hc}" stroke-width="8" fill="none" stroke-linecap="round" stroke-opacity=".9"/>`;
    s += `<path d="M432 456 Q424 484 440 488" stroke="${SKIN[p.skin][1]}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    if (p.mouth === 'open') s += `<path d="M398 512 Q430 556 462 512 Z" fill="#7A2638"/><path d="M406 514 Q430 522 454 514 L451 521 Q430 528 409 521 Z" fill="#fff"/>`;
    else s += `<path d="M400 516 Q430 540 460 516" stroke="#9C3B4C" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="360" cy="488" rx="24" ry="13" fill="#FF6F86" fill-opacity=".3"/><ellipse cx="500" cy="488" rx="24" ry="13" fill="#FF6F86" fill-opacity=".3"/>`;
    return s;
  }

  function acc(p) {
    let s = '';
    for (const a of p.acc) {
      if (a === 'glasses') s += `<circle cx="388" cy="438" r="36" fill="#fff" fill-opacity=".14" stroke="${INK}" stroke-width="6"/><circle cx="472" cy="438" r="36" fill="#fff" fill-opacity=".14" stroke="${INK}" stroke-width="6"/><path d="M424 434 Q430 426 436 434 M352 432 L316 424 M508 432 L544 424" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      if (a === 'hoops') s += `<circle cx="316" cy="500" r="17" fill="none" stroke="#F2C14E" stroke-width="6"/><circle cx="544" cy="500" r="17" fill="none" stroke="#F2C14E" stroke-width="6"/>`;
      if (a === 'stud') s += `<circle cx="314" cy="482" r="7" fill="#F2C14E"/><circle cx="546" cy="482" r="7" fill="#F2C14E"/>`;
      if (a === 'flower') s += `<g transform="translate(520 322)">${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-18" rx="12" ry="18" fill="#FFB3C7" transform="rotate(${r})"/>`).join('')}<circle r="10" fill="#FFD24D"/></g>`;
      if (a === 'phones') s += `<path d="M322 690 C318 790 542 790 538 690" stroke="#2D2A3E" stroke-width="26" fill="none" stroke-linecap="round"/><ellipse cx="318" cy="676" rx="34" ry="46" fill="#3A3650"/><ellipse cx="542" cy="676" rx="34" ry="46" fill="#3A3650"/><ellipse cx="318" cy="672" rx="18" ry="26" fill="#FF6B6B"/><ellipse cx="542" cy="672" rx="18" ry="26" fill="#FF6B6B"/>`;
    }
    return s;
  }

  function person(p, i) {
    const [sk, sd] = SKIN[p.skin];
    const h = hair(p);
    return `<g id="ps${i}">
      <ellipse cx="470" cy="840" rx="380" ry="190" fill="#000" fill-opacity=".08"/>
      ${h.back}
      ${torso(p)}
      <path d="M384 520 L384 644 Q430 676 476 644 L476 520 Z" fill="${sd}"/>
      ${collar(p)}
      <ellipse cx="314" cy="444" rx="21" ry="31" fill="${sk}"/><ellipse cx="546" cy="444" rx="21" ry="31" fill="${sk}"/>
      <ellipse cx="430" cy="420" rx="116" ry="138" fill="${sk}"/>
      <g clip-path="url(#hc)"><ellipse cx="528" cy="440" rx="80" ry="160" fill="${sd}" fill-opacity=".45"/></g>
      ${face(p)}
      ${h.front}
      ${acc(p)}
    </g>`;
  }

  function backdrop(p, i) {
    return `<g id="bg${i}"><rect width="860" height="970" fill="url(#bgG${i})"/>
      <circle cx="430" cy="420" r="300" fill="#fff" fill-opacity=".2"/>
      <circle cx="430" cy="420" r="210" fill="#fff" fill-opacity=".14"/>
      <circle cx="${120 + (i * 97) % 600}" cy="${130 + (i * 53) % 200}" r="${22 + (i % 3) * 10}" fill="#fff" fill-opacity=".35"/>
      <circle cx="${700 - (i * 61) % 500}" cy="${250 + (i * 37) % 180}" r="${12 + (i % 2) * 8}" fill="#fff" fill-opacity=".3"/></g>`;
  }

  function cell(p, i) {
    return `<g id="cell${i}"><g clip-path="url(#cellClip)"><use href="#bg${i}"/><use href="#ps${i}"/>
      <rect y="560" width="860" height="410" fill="url(#cellShade)"/>
      <rect x="56" y="770" width="${200 + (i * 37) % 120}" height="52" rx="26" fill="#fff" fill-opacity=".92"/>
      <rect x="56" y="846" width="${150 + (i * 23) % 90}" height="34" rx="17" fill="#fff" fill-opacity=".5"/>
      <circle cx="764" cy="96" r="52" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="12" stroke-dasharray="${(3.27 * p.compat).toFixed(0)} 400" transform="rotate(-90 764 96)"/></g></g>`;
  }

  function defs() {
    let g = '';
    people.forEach((p, i) => { g += `<linearGradient id="bgG${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.bg[0]}"/><stop offset="1" stop-color="${p.bg[1]}"/></linearGradient>`; });
    g += `<clipPath id="hc"><ellipse cx="430" cy="420" rx="116" ry="138"/></clipPath>
      <clipPath id="cellClip"><rect width="860" height="970" rx="56"/></clipPath>
      <linearGradient id="cellShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140A26" stop-opacity="0"/><stop offset="1" stop-color="#140A26" stop-opacity=".7"/></linearGradient>`;
    people.forEach((p, i) => { g += backdrop(p, i) + person(p, i) + cell(p, i); });
    return `<defs>${g}</defs>`;
  }
  return { people, defs, SKIN };
})();
