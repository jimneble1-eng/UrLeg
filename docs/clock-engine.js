/**
 * UrLeg Clock Engine (0. klasse -> 3. klasse+)
 * Authentic Danish clock phrasing ("halv tre" = 02:30, "kvart i fem" = 04:45),
 * progressive analog/digital/24h/time-offset tasks, and SVG clock renderer.
 */
(function (globalScope) {
  "use strict";

  const HOUR_WORDS = {
    1: "et", 2: "to", 3: "tre", 4: "fire", 5: "fem", 6: "seks",
    7: "syv", 8: "otte", 9: "ni", 10: "ti", 11: "elleve", 12: "tolv"
  };

  const LEVEL_INFO = [
    { level: 1, title: "Niveau 1", grade: "0. klasse", desc: "Hele timer på analogt ur" },
    { level: 2, title: "Niveau 2", grade: "0.–1. kl.", desc: "Halve timer (halv tre, halv syv)" },
    { level: 3, title: "Niveau 3", grade: "1. klasse", desc: "Find det rigtige ur ud fra dansk tid" },
    { level: 4, title: "Niveau 4", grade: "1.–2. kl.", desc: "Kvart over og kvart i" },
    { level: 5, title: "Niveau 5", grade: "2. klasse", desc: "5-minutters intervaller hele vejen rundt" },
    { level: 6, title: "Niveau 6", grade: "2.–3. kl.", desc: "24-timers ur (eftermiddag & aften)" },
    { level: 7, title: "Niveau 7+", grade: "3. klasse", desc: "Tidsrejse (+1 time, +30 min, +15 min)" }
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function to12(h) {
    const v = ((h % 12) + 12) % 12;
    return v === 0 ? 12 : v;
  }

  function next12(h12) {
    return h12 === 12 ? 1 : h12 + 1;
  }

  function formatDigital(h, m) {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  /**
   * Authentic Danish clock phrase for 5-minute increments.
   * Example: (2, 30) -> "halv tre", (12, 45) -> "kvart i et".
   */
  function danishClockPhrase(h, m) {
    const h12 = to12(h);
    const nh = next12(h12);
    const hw = HOUR_WORDS[h12];
    const nhw = HOUR_WORDS[nh];

    switch (m) {
      case 0:  return `klokken ${hw}`;
      case 5:  return `fem minutter over ${hw}`;
      case 10: return `ti minutter over ${hw}`;
      case 15: return `kvart over ${hw}`;
      case 20: return `tyve minutter over ${hw}`;
      case 25: return `fem minutter i halv ${nhw}`;
      case 30: return `halv ${nhw}`;
      case 35: return `fem minutter over halv ${nhw}`;
      case 40: return `tyve minutter i ${nhw}`;
      case 45: return `kvart i ${nhw}`;
      case 50: return `ti minutter i ${nhw}`;
      case 55: return `fem minutter i ${nhw}`;
      default: return `${h12}:${String(m).padStart(2, "0")}`;
    }
  }

  function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
  }

  function renderClockSVG(hour, minute, options = {}) {
    const {
      size = 188,
      mini = false,
      showHint = false
    } = options;

    const h12 = to12(hour);
    const minAngle = minute * 6;
    const hourAngle = (h12 % 12) * 30 + minute * 0.5;
    const cx = 100;
    const cy = 100;

    // Minute pie wedge for visual hint scaffolding
    let wedgeSvg = "";
    if (showHint && minute > 0) {
      const r = 74;
      const rad = ((minAngle - 90) * Math.PI) / 180;
      const x2 = cx + r * Math.cos(rad);
      const y2 = cy + r * Math.sin(rad);
      const largeArc = minAngle > 180 ? 1 : 0;
      wedgeSvg = `<path d="M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="rgba(51, 153, 245, 0.20)" />`;
    }

    // Hour highlight halo on hint
    let hourHaloSvg = "";
    if (showHint) {
      const targetNum = h12;
      const aRad = ((targetNum * 30 - 90) * Math.PI) / 180;
      const hx = cx + 68 * Math.cos(aRad);
      const hy = cy + 68 * Math.sin(aRad);
      hourHaloSvg = `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="15" fill="rgba(252, 115, 117, 0.28)" stroke="#F43F5E" stroke-width="2" />`;
    }

    // Tick marks (60 ticks on hero, 12 ticks on mini)
    let ticksSvg = "";
    const step = mini ? 5 : 1;
    for (let i = 0; i < 60; i += step) {
      const isMajor = i % 5 === 0;
      const aRad = ((i * 6 - 90) * Math.PI) / 180;
      const rOuter = 88;
      const rInner = isMajor ? (mini ? 77 : 79) : 83;
      const x1 = cx + rInner * Math.cos(aRad);
      const y1 = cy + rInner * Math.sin(aRad);
      const x2 = cx + rOuter * Math.cos(aRad);
      const y2 = cy + rOuter * Math.sin(aRad);
      ticksSvg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${isMajor ? "#334E68" : "#CBD5E1"}" stroke-width="${isMajor ? (mini ? 3.2 : 2.8) : 1.5}" stroke-linecap="round" />`;
    }

    // Numbers: all 1..12 on hero, 12/3/6/9 on mini
    let numsSvg = "";
    const nums = mini ? [12, 3, 6, 9] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const numR = mini ? 62 : 68;
    const fontSize = mini ? 21 : 17;
    nums.forEach((n) => {
      const aRad = ((n * 30 - 90) * Math.PI) / 180;
      const nx = cx + numR * Math.cos(aRad);
      const ny = cy + numR * Math.sin(aRad);
      numsSvg += `<text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${fontSize}" font-weight="900" fill="#1F3352" font-family="ui-rounded, -apple-system, sans-serif">${n}</text>`;
    });

    // Optional outer minute helper numbers on hint
    let minLabelsSvg = "";
    if (showHint && !mini) {
      [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].forEach((mm) => {
        const aRad = ((mm * 6 - 90) * Math.PI) / 180;
        const mx = cx + 95.5 * Math.cos(aRad);
        const my = cy + 95.5 * Math.sin(aRad);
        const isCurrent = mm === minute;
        minLabelsSvg += `<text x="${mx.toFixed(1)}" y="${my.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="8.5" font-weight="900" fill="${isCurrent ? "#1D4ED8" : "#64748B"}">${mm}</text>`;
      });
    }

    const hourLen = mini ? 42 : 46;
    const minLen = mini ? 63 : 66;
    const hourW = mini ? 9 : 8.5;
    const minW = mini ? 6.5 : 6;

    return `
      <svg width="${size}" height="${size}" viewBox="0 0 200 200" aria-hidden="true" style="display:block;overflow:visible;">
        <circle cx="100" cy="100" r="93" fill="#FFFFFF" stroke="#FC7375" stroke-width="${mini ? 9 : 8}" />
        <circle cx="100" cy="100" r="89" fill="#FFFFFF" />
        ${wedgeSvg}
        ${ticksSvg}
        ${hourHaloSvg}
        ${numsSvg}
        ${minLabelsSvg}
        <g transform="rotate(${hourAngle.toFixed(1)} 100 100)">
          <line x1="100" y1="108" x2="100" y2="${100 - hourLen}" stroke="#F43F5E" stroke-width="${hourW}" stroke-linecap="round" />
        </g>
        <g transform="rotate(${minAngle.toFixed(1)} 100 100)">
          <line x1="100" y1="110" x2="100" y2="${100 - minLen}" stroke="#2563EB" stroke-width="${minW}" stroke-linecap="round" />
        </g>
        <circle cx="100" cy="100" r="${mini ? 7.5 : 7}" fill="#1F3352" />
        <circle cx="100" cy="100" r="3" fill="#FCC22E" />
      </svg>`;
  }

  function makeChoiceObj(h, m, isCorrect, is24h = false) {
    const label = formatDigital(h, m);
    return {
      id: `cl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      hour: h,
      minute: m,
      label,
      is24h,
      isCorrect,
      eliminated: false
    };
  }

  function buildTimeChoices(answerH, answerM, count, candidateList, is24h = false) {
    const seen = new Set([`${answerH}:${answerM}`]);
    const list = [makeChoiceObj(answerH, answerM, true, is24h)];

    for (const [ch, cm] of shuffle(candidateList)) {
      if (list.length >= count) break;
      const k = `${ch}:${cm}`;
      if (!seen.has(k)) {
        seen.add(k);
        list.push(makeChoiceObj(ch, cm, false, is24h));
      }
    }

    // Fallback distinct hours if still short
    let guard = 0;
    while (list.length < count && guard < 40) {
      guard += 1;
      const fh = is24h ? randInt(13, 22) : randInt(1, 12);
      const k = `${fh}:${answerM}`;
      if (!seen.has(k)) {
        seen.add(k);
        list.push(makeChoiceObj(fh, answerM, false, is24h));
      }
    }
    return shuffle(list);
  }

  // ---- Progressive Level Generators ----

  function genLevel1() {
    // 0. klasse: Whole hours (analog -> digital, 4 choices)
    const h = randInt(1, 12);
    const m = 0;
    const cands = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      .filter(x => x !== h)
      .map(x => [x, 0]);
    return {
      key: `l1:${h}:0`,
      level: 1,
      mode: "analog-to-digital",
      displayHour: h,
      displayMinute: m,
      answerHour: h,
      answerMinute: m,
      answerLabel: formatDigital(h, m),
      answerSpoken: `Klokken er ${HOUR_WORDS[h]}`,
      spokenPrompt: "Hvad er klokken?",
      topBadge: null,
      hintText: `Rød viser peger på ${h} · Blå på 12 (00 min)`,
      choices: buildTimeChoices(h, m, 4, cands)
    };
  }

  function genLevel2() {
    // 0.-1. kl.: Half hours (75%) & whole hours (25%), analog -> digital, 4 choices
    const isHalf = Math.random() < 0.75;
    const h = randInt(1, 12);
    const m = isHalf ? 30 : 0;
    const nh = next12(h);
    const ph = h === 1 ? 12 : h - 1;
    const cands = isHalf
      ? [[nh, 30], [h, 0], [ph, 30], [nh, 0], [to12(h + 2), 30], [to12(h + 6), 30]]
      : [[nh, 0], [h, 30], [ph, 0], [to12(h + 3), 0], [to12(h + 6), 0]];
    return {
      key: `l2:${h}:${m}`,
      level: 2,
      mode: "analog-to-digital",
      displayHour: h,
      displayMinute: m,
      answerHour: h,
      answerMinute: m,
      answerLabel: formatDigital(h, m),
      answerSpoken: `Klokken er ${danishClockPhrase(h, m)}`,
      spokenPrompt: "Hvad er klokken?",
      topBadge: null,
      hintText: isHalf
        ? `Rød viser er lige efter ${h} · Blå på 6 = 30 min (halv ${HOUR_WORDS[nh]})`
        : `Rød viser peger på ${h} · Blå på 12 = 00 min`,
      choices: buildTimeChoices(h, m, 4, cands)
    };
  }

  function genLevel3() {
    // 1. klasse: Danish clock phrase -> pick matching ANALOG clock (4 mini clocks)
    const isHalf = Math.random() < 0.65;
    const h = randInt(1, 12);
    const m = isHalf ? 30 : 0;
    const nh = next12(h);
    const ph = h === 1 ? 12 : h - 1;
    const phrase = danishClockPhrase(h, m);
    const cands = isHalf
      ? [[nh, 30], [h, 0], [ph, 30], [nh, 0], [to12(h + 4), 30]]
      : [[nh, 0], [h, 30], [ph, 0], [to12(h + 3), 0], [to12(h + 5), 0]];
    return {
      key: `l3:${h}:${m}`,
      level: 3,
      mode: "phrase-to-analog",
      promptTitle: capitalize(phrase),
      displayHour: h,
      displayMinute: m,
      answerHour: h,
      answerMinute: m,
      answerLabel: formatDigital(h, m),
      answerSpoken: `Klokken er ${phrase}`,
      spokenPrompt: `Find uret hvor klokken er ${phrase}`,
      topBadge: null,
      hintText: isHalf
        ? `Halv ${HOUR_WORDS[nh]} = mellem ${h} og ${nh} · blå viser på 6`
        : `Blå viser på 12 · rød viser på ${h}`,
      choices: buildTimeChoices(h, m, 4, cands)
    };
  }

  function genLevel4() {
    // 1.-2. kl.: Quarter past (15) & Quarter to (45), mix of analog->digital and phrase->analog
    const h = randInt(1, 12);
    const m = pick([15, 45, 15, 45, 30]);
    const nh = next12(h);
    const ph = h === 1 ? 12 : h - 1;
    const phrase = danishClockPhrase(h, m);
    const mode = Math.random() < 0.55 ? "analog-to-digital" : "phrase-to-analog";

    const cands = [
      [h, m === 15 ? 45 : 15],
      [nh, m],
      [ph, m],
      [h, 30],
      [h, 0],
      [nh, m === 45 ? 15 : 45]
    ];

    const hintMap = {
      15: `Kvart over = blå viser på 3 (15 min) · efter ${h}`,
      45: `Kvart i ${HOUR_WORDS[nh]} = blå viser på 9 (45 min) · lige før ${nh}`,
      30: `Halv ${HOUR_WORDS[nh]} = blå viser på 6 (30 min)`
    };

    return {
      key: `l4:${mode}:${h}:${m}`,
      level: 4,
      mode,
      promptTitle: mode === "phrase-to-analog" ? capitalize(phrase) : null,
      displayHour: h,
      displayMinute: m,
      answerHour: h,
      answerMinute: m,
      answerLabel: formatDigital(h, m),
      answerSpoken: `Klokken er ${phrase}`,
      spokenPrompt: mode === "phrase-to-analog"
        ? `Find uret hvor klokken er ${phrase}`
        : "Hvad er klokken?",
      topBadge: null,
      hintText: hintMap[m],
      choices: buildTimeChoices(h, m, mode === "phrase-to-analog" ? 4 : 6, cands)
    };
  }

  function genLevel5() {
    // 2. klasse: 5-minute increments all around the clock
    const h = randInt(1, 12);
    const m = pick([5, 10, 20, 25, 35, 40, 50, 55]);
    const nh = next12(h);
    const phrase = danishClockPhrase(h, m);
    const mode = Math.random() < 0.6 ? "analog-to-digital" : "phrase-to-analog";
    const oppM = (60 - m) % 60;
    const plus5 = (m + 5) % 60;
    const minus5 = (m + 55) % 60;
    const cands = [
      [h, oppM],
      [h, plus5],
      [h, minus5],
      [nh, m],
      [h === 1 ? 12 : h - 1, m],
      [nh, oppM]
    ];

    return {
      key: `l5:${mode}:${h}:${m}`,
      level: 5,
      mode,
      promptTitle: mode === "phrase-to-analog" ? capitalize(phrase) : null,
      displayHour: h,
      displayMinute: m,
      answerHour: h,
      answerMinute: m,
      answerLabel: formatDigital(h, m),
      answerSpoken: `Klokken er ${phrase}`,
      spokenPrompt: mode === "phrase-to-analog"
        ? `Find uret hvor klokken er ${phrase}`
        : "Hvad er klokken?",
      topBadge: null,
      hintText: `Blå viser ved ${m / 5}-tallet (${m} min) · time er efter ${h}`,
      choices: buildTimeChoices(h, m, mode === "phrase-to-analog" ? 4 : 6, cands)
    };
  }

  function genLevel6() {
    // 2.-3. kl.: 24-hour afternoon/evening clock (13:00 - 22:45)
    const h24 = randInt(13, 22);
    const h12 = h24 - 12;
    const m = pick([0, 15, 30, 45, 10, 20, 40, 50]);
    const isEvening = h24 >= 18;
    const periodLabel = isEvening ? "🌙 Aften" : "☀️ Eftermiddag";
    const periodSpoken = isEvening ? "om aftenen" : "om eftermiddagen";

    const cands = [
      [h24 === 22 ? 21 : h24 + 1, m],
      [h24 === 13 ? 14 : h24 - 1, m],
      [h24, (m + 30) % 60],
      [h12 + 12 === 22 ? 20 : h24 + 2, m],
      [h24, (m + 15) % 60],
      [h12, m] // Plausible trap: forgot +12
    ];

    return {
      key: `l6:${h24}:${m}`,
      level: 6,
      mode: "analog-to-digital",
      displayHour: h12,
      displayMinute: m,
      answerHour: h24,
      answerMinute: m,
      answerLabel: formatDigital(h24, m),
      answerSpoken: `Klokken er ${h24} ${m === 0 ? "nul nul" : m}`,
      spokenPrompt: `Det er ${periodSpoken}. Hvad viser digital-uret?`,
      topBadge: periodLabel,
      hintText: `Eftermiddag/aften: læg 12 til timeviseren (${h12} + 12) · ${String(m).padStart(2, "0")} min`,
      choices: buildTimeChoices(h24, m, 6, cands, true)
    };
  }

  function genLevel7Plus(level) {
    // 3. klasse+: Time travel ("Hvad er klokken om +1 time / +30 min / +15 min / +2 timer?")
    const startH = randInt(1, 12);
    const startM = pick([0, 15, 30, 45]);
    const offsets = level === 7
      ? [
          { mins: 60, badge: "+ 1 time", spoken: "om en time" },
          { mins: 30, badge: "+ 30 min", spoken: "om en halv time" },
          { mins: 120, badge: "+ 2 timer", spoken: "om to timer" }
        ]
      : [
          { mins: 60, badge: "+ 1 time", spoken: "om en time" },
          { mins: 30, badge: "+ 30 min", spoken: "om en halv time" },
          { mins: 15, badge: "+ 15 min", spoken: "om et kvarter" },
          { mins: 45, badge: "+ 45 min", spoken: "om tre kvarter" },
          { mins: 90, badge: "+ 1½ time", spoken: "om halvanden time" }
        ];
    const off = pick(offsets);
    const totalStart = (startH % 12) * 60 + startM;
    const totalAns = (totalStart + off.mins) % (12 * 60);
    const ansH = to12(Math.floor(totalAns / 60));
    const ansM = totalAns % 60;

    const cands = [
      [startH, startM], // Forgot to add offset
      [next12(ansH), ansM],
      [ansH === 1 ? 12 : ansH - 1, ansM],
      [ansH, (ansM + 30) % 60],
      [ansH, (ansM + 15) % 60],
      [next12(startH), startM]
    ];

    const startPhrase = danishClockPhrase(startH, startM);
    const ansPhrase = danishClockPhrase(ansH, ansM);

    return {
      key: `l7:${startH}:${startM}+${off.mins}`,
      level,
      mode: "analog-to-digital",
      displayHour: startH,
      displayMinute: startM,
      answerHour: ansH,
      answerMinute: ansM,
      answerLabel: formatDigital(ansH, ansM),
      answerSpoken: `Klokken bliver ${ansPhrase}`,
      spokenPrompt: `Uret viser ${startPhrase}. Hvad er klokken ${off.spoken}?`,
      topBadge: `⏩ ${off.badge}`,
      hintText: `Uret viser nu ${formatDigital(startH, startM)} · læg ${off.badge.replace("+ ", "")} til`,
      choices: buildTimeChoices(ansH, ansM, 6, cands)
    };
  }

  function generateTask(level, recentKeys) {
    const lvl = Math.max(1, level);
    const makeOne = () => {
      switch (lvl) {
        case 1: return genLevel1();
        case 2: return genLevel2();
        case 3: return genLevel3();
        case 4: return genLevel4();
        case 5: return genLevel5();
        case 6: return genLevel6();
        default: return genLevel7Plus(lvl);
      }
    };

    let task = makeOne();
    if (recentKeys && recentKeys.size > 0) {
      for (let tries = 0; tries < 14; tries++) {
        if (!recentKeys.has(task.key)) break;
        task = makeOne();
      }
    }
    return task;
  }

  globalScope.UrLegClock = {
    LEVEL_INFO,
    danishClockPhrase,
    formatDigital,
    renderClockSVG,
    generateTask
  };
})(typeof window !== "undefined" ? window : globalThis);
