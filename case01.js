/* TIDELOCK · Case 01 "The Broken Wave" — hard version. Fictional, client-side only.
 * Needs an element with class .copy. Stage 1: rebuild the transmission (session, epoch,
 * XOR check, replay trap, ASCII decoding). Stage 2: correlate beacon + time on the map. */
(() => {
'use strict';
const host = document.querySelector('.copy');
if (!host) { console.error('TideLock: .copy not found'); return; }

// ---------- data (checks are computed, never typed by hand) ----------
const H2 = n => n.toString(16).toUpperCase().padStart(2, '0');
const xor = s => [...s].reduce((a, c) => a ^ c.charCodeAt(0), 0);
const hexOf = s => [...s].map(c => H2(c.charCodeAt(0)));
const PK = [
 {id:1,t:'19:22:01',ses:'A7',ep:'19:20',seq:3,txt:'P03|'},
 {id:2,t:'19:22:02',ses:'A7',ep:'19:20',seq:1,txt:'HELP|'},
 {id:3,t:'19:22:03',ses:'B2',ep:'19:20',seq:2,txt:'OBS-99|'},
 {id:4,t:'19:22:04',ses:'A7',ep:'19:20',seq:2,txt:'OBS-48|',chk:xor('OBS-47|')},
 {id:5,t:'19:22:05',ses:'A7',ep:'19:20',seq:4,txt:'19:12'},
 {id:6,t:'19:22:06',ses:'A7',ep:'19:20',seq:2,txt:'OBS-47|'},
 {id:7,t:'19:22:07',ses:'A7',ep:'19:20',seq:3,txt:'P03|'},
 {id:8,t:'19:22:08',ses:'A7',ep:'18:50',seq:4,txt:'18:52'}
].map(p => ({...p, bytes: hexOf(p.txt), check: H2(p.chk !== undefined ? p.chk : xor(p.txt))}));
const SOLUTION = [[2],[6],[1,7],[5]];
const BEACONS = [['P03','18:52','Sheltered inlet'],['P08','19:12','West pier'],['P03','19:12','East jetty'],['P11','19:12','North beach']];
const SPOTS = {'Sheltered inlet':[70,150],'West pier':[130,80],'East jetty':[300,120],'North beach':[220,40]};
const HINTS = [
 ['Not every fragment belongs to this transmission. Compare session and epoch with the dispatch record.',
  'Two fragments share sequence 2, and two claim sequence 4. For each suspect, XOR all its payload bytes and compare with the recorded check. A valid check alone is not enough.',
  'Order: #02, #06, then #01 or #07 (identical), then #05.'],
 ['Use the ASCII card on the bytes of the fragments you assembled.',
  'The beacon log needs both the beacon ID and the time.',
  'P03 at 19:12 is the East jetty.']
];

// ---------- styles ----------
const css = `
.pw-launch{pointer-events:auto;display:inline-flex;align-items:center;gap:16px;margin-top:24px;min-height:48px;padding:6px 8px 6px 18px;border:1px solid #c8e4da;background:#c8e4da;color:#09221f;font:700 11px/1.2 Arial,sans-serif;letter-spacing:.13em;cursor:pointer}
.pw-launch span{display:grid;place-items:center;width:34px;height:34px;background:#a7cfc2;font-size:17px}
.pw,.pw *{box-sizing:border-box}.pw[hidden]{display:none!important}
.pw{position:fixed;inset:0;z-index:100;overflow:auto;background:rgba(3,13,19,.8);color:#e8f3ef;font:15px/1.55 Arial,sans-serif;padding:3vh 3vw}
.pw-box{max-width:1000px;margin:auto;background:#0a1d1b;border:1px solid #5d8576;box-shadow:0 25px 70px #000a;padding:clamp(16px,2.5vw,30px)}
.pw-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #3a5c4d;padding-bottom:14px}
.pw-brand{font-size:12px;font-weight:700;letter-spacing:.2em}.pw-brand b{font-weight:400;color:#a7cfc2}
.pw-sig{font:700 11px ui-monospace,monospace;letter-spacing:.1em;color:#efc48f}
.pw button,.pw input,.pw select{font:inherit}.pw button{cursor:pointer}
.pw :focus-visible{outline:3px solid #efba86;outline-offset:2px}
.pw-x,.pw-ghost{min-height:44px;border:1px solid #66847b;background:#102521;color:#d8e8e0;padding:8px 14px}
.pw-btn{min-height:44px;border:1px solid #aed5c4;background:#c5e5d6;color:#0a2722;padding:8px 16px;font-weight:700;font-size:12px;letter-spacing:.08em;text-transform:uppercase}
.pw-btn:hover{background:#e6fff3}
.pw h2{font:400 clamp(28px,4.5vw,42px)/1.05 Georgia,serif;margin:18px 0 8px;letter-spacing:-.03em}.pw h3{margin:0 0 8px;font-size:13px;letter-spacing:.1em;color:#a7cfc2;text-transform:uppercase}
.pw p{color:#c5d8d0;margin:8px 0}.pw em{color:#aad9c8}
.pw-bk{border-left:3px solid #d7b182;background:#102620;padding:10px 14px;margin:14px 0;color:#e4dbc9}
.pw-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:14px;margin-top:14px}
@media(max-width:760px){.pw-grid{grid-template-columns:1fr}}
.pw-panel{background:#071915;border:1px solid #3d7551;padding:14px;min-width:0}
.pw-mono{font:13px/1.7 ui-monospace,monospace;color:#cfeccd;overflow-wrap:anywhere;margin:0}
.pw-pk{display:grid;grid-template-columns:34px 62px 38px 1fr;gap:8px;width:100%;min-height:44px;align-items:center;text-align:left;margin:4px 0;padding:6px 8px;background:#122d26;border:1px solid #345a49;color:#d9ece0;font:12px ui-monospace,monospace}
.pw-pk[aria-pressed=true]{border-color:#c2eacb;background:#24513e}
.pw table{width:100%;border-collapse:collapse;font:13px ui-monospace,monospace;margin-top:6px}
.pw th,.pw td{border:1px solid #365b49;padding:6px 8px;text-align:left}.pw th{color:#a7cfc2}
.pw label{display:block;margin:12px 0 5px;font-weight:700;font-size:13px;color:#cfe5d9}
.pw input[type=text],.pw select{width:100%;min-height:44px;padding:8px 10px;background:#06130f;border:1px solid #4f8a68;color:#e5f6e0;font:14px ui-monospace,monospace}
.pw-row{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}.pw-row>div{flex:1;min-width:130px}
.pw details{margin-top:10px;background:#102620;border:1px solid #476a54;padding:8px 12px}.pw summary{cursor:pointer;font-weight:700}
.pw-fb{min-height:28px;margin:12px 0 0;color:#f2caa4;font-size:14px}.pw-fb.ok{color:#b8e9c5}
.pw-hint{color:#a9c5b4;font-size:13px;border-left:2px solid #aacbb4;padding-left:10px;margin-top:12px}
.pw-map{width:100%;height:auto;background:#06130f;border:1px solid #3d7551}
.pw-map text{fill:#cfe5d9;font:11px Arial,sans-serif}
.pw-spot{cursor:pointer}.pw-spot circle{fill:#122d26;stroke:#8fc2a8;stroke-width:2}.pw-spot[aria-pressed=true] circle{fill:#e7c08d}
.pw-spot:focus-visible{outline:3px solid #efba86}
.pw-ev{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}.pw-ev div{border:1px solid #6e8e7b;padding:10px 14px;background:#0f2722;font:13px ui-monospace,monospace}

/* BEACON / incoming radio transmission */
.pw{padding-bottom:210px}
.pw-guide{position:fixed;z-index:102;right:clamp(14px,3vw,42px);bottom:clamp(14px,3vh,28px);width:min(570px,calc(100vw - 28px));display:grid;grid-template-columns:58px minmax(0,1fr);column-gap:16px;align-items:start;padding:16px 18px;background:linear-gradient(115deg,rgba(9,32,35,.98),rgba(4,17,23,.98));border:1px solid #709b92;box-shadow:0 18px 65px #000b,0 0 30px #69d7b00f;color:#edf7f2}
.pw-guide::before{content:'';position:absolute;top:0;left:0;width:68px;height:2px;background:#dfbc8a}
.pw-guide-portrait{width:56px;height:56px;display:grid;place-items:center;border-radius:50%;border:1px solid #83b6a2;background:radial-gradient(circle,#224c48,#0b2226 70%);box-shadow:0 0 22px #83d5b01c}
.pw-guide-wave{height:23px;display:flex;align-items:center;gap:3px}.pw-guide-wave span{width:2px;height:8px;background:#bcebd4;border-radius:2px;animation:pw-guide-signal 1.8s ease-in-out infinite}.pw-guide-wave span:nth-child(2),.pw-guide-wave span:nth-child(4){height:17px;animation-delay:-.6s}.pw-guide-wave span:nth-child(3){height:23px;animation-delay:-1.2s}@keyframes pw-guide-signal{0%,100%{transform:scaleY(.55);opacity:.7}50%{transform:scaleY(1);opacity:1}}
.pw-guide-main{min-width:0}.pw-guide-head{display:flex;align-items:center;gap:12px}.pw-guide-name{color:#e8f7ef;font:800 12px Arial,sans-serif;letter-spacing:.18em}.pw-guide-name small{display:block;margin-top:4px;color:#abcfc0;font:10px ui-monospace,monospace;letter-spacing:.1em}.pw-guide-state{color:#d7bd97;font:10px ui-monospace,monospace;letter-spacing:.08em;margin-left:auto}
.pw-guide-toggle{min-width:44px;min-height:44px;background:transparent;border:1px solid #5b8077;color:#d6e9de;padding:6px 10px;font-size:12px}.pw-guide-toggle:hover{background:#21423b}
.pw-guide p.pw-guide-line{margin:11px 0 12px;color:#f0f9f2;font:15px/1.55 Arial,sans-serif}.pw-guide-controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.pw-guide-controls button{min-height:44px;border:1px solid #87b9a5;background:#20473c;color:#edf9ef;padding:8px 12px;font-size:12px;font-weight:700}.pw-guide-controls button:hover{background:#30634f}.pw-guide-controls button:disabled{opacity:.5;cursor:default}.pw-guide-controls small{color:#accbb8;font-size:12px}
.pw-guide.is-collapsed{width:auto;max-width:calc(100vw - 28px);display:flex;align-items:center;padding:7px 8px;gap:9px}.pw-guide.is-collapsed .pw-guide-portrait{width:40px;height:40px;flex:none}.pw-guide.is-collapsed .pw-guide-wave{transform:scale(.72)}.pw-guide.is-collapsed .pw-guide-main{min-width:0}.pw-guide.is-collapsed .pw-guide-name small,.pw-guide.is-collapsed .pw-guide-line,.pw-guide.is-collapsed .pw-guide-controls,.pw-guide.is-collapsed .pw-guide-state{display:none}.pw-guide.is-collapsed .pw-guide-head{gap:12px}
@media(max-width:600px){.pw{padding-bottom:230px}.pw-guide{right:10px;bottom:10px;width:calc(100vw - 20px);grid-template-columns:42px minmax(0,1fr);gap:10px;padding:11px}.pw-guide-portrait{width:42px;height:42px}.pw-guide-wave{transform:scale(.75)}.pw-guide p.pw-guide-line{font-size:14px;line-height:1.45;margin:8px 0}.pw-guide-state{display:none}.pw-guide-toggle{min-height:40px}.pw-guide.is-collapsed{width:auto}.pw-guide-controls button{min-height:40px}}
@media(prefers-reduced-motion:reduce){.pw-guide-wave span{animation:none!important}}

`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

// ---------- state & shell ----------
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const state = { stage: 0, sel: 0, acc: 0, steps: [], hints: [0,0], loc: '', pinned: false, guideCollapsed: false };
const launch = document.createElement('button');
launch.className = 'pw-launch'; launch.innerHTML = 'BEGIN THE INVESTIGATION <span aria-hidden="true">↗</span>';
host.appendChild(launch);
const root = document.createElement('div');
root.className = 'pw'; root.hidden = true;
root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true'); root.setAttribute('aria-labelledby','pw-t');
document.body.appendChild(root);
const $ = s => root.querySelector(s);
const shell = inner => `<div class="pw-box pw-stage-${state.stage}"><div class="pw-top"><span class="pw-brand">TIDE<b>LOCK</b> <span class="pw-brand-case">/ CASE 01</span></span><span class="pw-sig">● &nbsp; SIGNAL ${state.stage >= 3 ? 'LOCATED' : 'LOST'}</span><button class="pw-x" data-act="close">← Return to ocean</button></div>${state.stage ? `<nav class="pw-progress" aria-label="Case progress"><span class="${state.stage===1?'active':''}">01 / TRANSMISSION</span><span class="${state.stage===2?'active':''}">02 / LOCATION</span><span class="${state.stage===3?'active':''}">03 / SEARCH RESULT</span></nav>`:''}${inner}${guide()}</div>`;
function guide() {
  const level = state.stage === 1 || state.stage === 2 ? state.hints[state.stage - 1] : 0;
  const lines = [
    'I’m here. I caught fragments of the signal before it went quiet. Let’s see what the boat was trying to tell us.',
    'Start with dispatch. The fragments may look alike, but not every signal belongs to this incident.',
    'We have the signal. Now decode the beacon and the time. We need both before we send anyone out.',
    'P03 is the important part. The observation ID can probably wait.'
  ];
  const message = level ? HINTS[state.stage - 1][level - 1] : lines[state.stage];
  const hintLabel = level === 0 ? 'Ask for a hint' : level === 1 ? 'Another hint' : level === 2 ? 'Reveal solution' : 'All hints shown';
  const hint = state.stage === 1 || state.stage === 2 ? `<div class="pw-guide-controls"><button data-act="hint" ${level === 3 ? 'disabled' : ''}>${hintLabel}</button><small>${level ? `Hint ${level} / 3` : 'Hints are optional'}</small></div>` : '';
  return `<aside class="pw-guide ${state.guideCollapsed ? 'is-collapsed' : ''}" aria-label="BEACON, your investigation companion"><div class="pw-guide-portrait" aria-hidden="true"><div class="pw-guide-wave"><span></span><span></span><span></span><span></span><span></span></div></div><div class="pw-guide-main"><div class="pw-guide-head"><div class="pw-guide-name">BEACON<small>COASTAL RADIO / COMPANION</small></div><span class="pw-guide-state">ON COMMS</span><button class="pw-guide-toggle" data-act="guide-toggle" aria-expanded="${!state.guideCollapsed}" aria-label="${state.guideCollapsed ? 'Expand BEACON' : 'Minimize BEACON'}">${state.guideCollapsed ? 'Ask BEACON' : 'Minimize'}</button></div><p class="pw-guide-line" id="pw-guide-line" aria-live="polite">${message}</p>${hint}</div></aside>`;
}
const form = (n, extra, btn) => `${extra}<div class="pw-row" style="margin-top:12px"><button class="pw-btn" data-act="submit${n}">${btn}</button></div><p class="pw-fb" id="pw-fb" aria-live="polite"></p>`;

function render() {
  let h = '';
  if (state.stage === 0) {
    h = `<section class="pw-opening"><div class="pw-opening-copy"><div class="pw-kicker">CASE 01 / INCOMING TRANSMISSION</div><h2 id="pw-t">The broken<br><em>wave.</em></h2><div class="pw-alert"><span class="pw-dot" aria-hidden="true"></span><b>19:22 — DISTRESS SIGNAL DETECTED</b></div><p>A boat’s transmission has broken into fragments. A rescue team has been alerted, but the signal is incomplete.</p><p>Recover the message. Find where it came from.</p><button class="pw-btn" data-act="next">Open the capture <span aria-hidden="true">↗</span></button></div><span class="pw-scene-stamp">NR-4 / OFFSHORE</span></section>`;
  } else if (state.stage === 1) {
    h = `<div class="pw-kicker pw-page-label">CASE 01 / SIGNAL ANALYSIS</div><h2 id="pw-t">Rebuild the <em>transmission.</em></h2><p class="pw-lead">Inspect the capture, identify trustworthy fragments and reconstruct the call.</p>
    <div class="pw-bk"><b>DISPATCH RECORD</b> — Boat NR-4 · Radio session <b>A7</b> · Session opened <b>19:20</b> · Connection lost 19:22</div>
    <div class="pw-grid">
     <div class="pw-panel pw-capture"><div class="pw-panel-top"><h3>Radio capture</h3><span>08 FRAGMENTS</span></div><p class="pw-panel-sub">Select a packet to inspect its details.</p><div class="pw-pk-head" aria-hidden="true"><span>ID</span><span>SESSION</span><span>SEQ</span><span>PAYLOAD / HEX</span></div><div id="pw-pk"></div></div>
     <div class="pw-panel pw-inspector"><div class="pw-panel-top"><h3>Packet inspector</h3><span>READ ONLY</span></div><div id="pw-ins" class="pw-mono"></div>
      <h3 style="margin-top:14px">XOR accumulator</h3><div class="pw-row"><div><label for="pw-b" style="margin:0 0 4px">Next byte (hex)</label><input type="text" id="pw-b" maxlength="2" spellcheck="false" autocomplete="off"></div><button class="pw-btn" data-act="xor">XOR in</button><button class="pw-ghost" data-act="xorreset">Reset</button></div><div id="pw-tool" class="pw-mono" style="margin-top:8px" aria-live="polite"></div></div>
    </div>
    <details><summary>Protocol card</summary><p>1. Fragments belong to the current transmission only: same session, same epoch as the dispatch record.<br>2. Order them by sequence number (1 to 4).<br>3. A fragment's check byte is the XOR of all its payload bytes, including separators. Values are in hexadecimal.<br>4. Discard any fragment whose check does not match.<br>5. Identical retransmissions count once.</p></details>
    <details><summary>ASCII card</summary><p class="pw-mono">Digits: 0=30 1=31 … 9=39<br>Letters: A=41 B=42 C=43 … Z=5A (consecutive)<br>Symbols: - = 2D · : = 3A · | = 7C</p></details>
    ${form(1, `<div class="pw-row">${[1,2,3,4].map(i => `<div><label for="pw-s${i}">Slot ${i}</label><select id="pw-s${i}"><option value="0">— empty —</option>${PK.map(p => `<option value="${p.id}">#0${p.id}</option>`).join('')}</select></div>`).join('')}</div>`, 'Reconstruct message')}`;
  } else if (state.stage === 2) {
    const stream = SOLUTION.map(s => PK.find(p => p.id === s[0]).bytes.join(' '));
    h = `<div class="pw-kicker pw-page-label">CASE 01 / LOCATION ANALYSIS</div><h2 id="pw-t">Where was the <em>beacon?</em></h2>
    <p>The message is assembled, but still in bytes:</p>
    <p class="pw-mono pw-panel">${stream.join('<br>')}</p>
    <div class="pw-grid"><div class="pw-panel"><h3>Beacon log</h3><table><tr><th>Beacon</th><th>Time</th><th>Receiver</th></tr>${BEACONS.map(b => `<tr><td>${b[0]}</td><td>${b[1]}</td><td>${b[2]}</td></tr>`).join('')}</table></div>
     <div class="pw-panel"><h3>Coast</h3><svg class="pw-map" viewBox="0 0 380 190" role="group" aria-label="Coastal map">${Object.entries(SPOTS).map(([n, p]) => `<g class="pw-spot" role="button" tabindex="0" aria-pressed="false" data-spot="${n}" aria-label="${n}"><circle cx="${p[0]}" cy="${p[1]}" r="12"/><text x="${p[0] - 36}" y="${p[1] + 28}">${n}</text></g>`).join('')}</svg>
     <p class="pw-mono" id="pw-loc">Selected: none</p></div></div>
    <details open><summary>ASCII card</summary><p class="pw-mono">Digits: 0=30 … 9=39 · Letters: A=41 … Z=5A · - = 2D · : = 3A · | = 7C</p></details>
    ${form(2, `<div class="pw-row"><div><label for="pw-be">Beacon ID</label><input type="text" id="pw-be" autocomplete="off"></div><div><label for="pw-ti">Time (hh:mm)</label><input type="text" id="pw-ti" autocomplete="off"></div></div>`, 'Send to rescue team')}`;
  } else {
    h = `<div class="pw-kicker pw-page-label">CASE 01 / SEARCH RESULT</div><h2 id="pw-t">A lead from <em>the water.</em></h2>
    <div class="pw-bk"><b>P03 · East jetty · 19:12</b><br>Damaged phone recovered. Surfer not found at this location.<br>The beacon is the phone's last reported position, not the surfer's current position.</div>
    <div class="pw-ev"><div>EVIDENCE · Phone (East jetty, 19:12)</div>${state.pinned ? '<div>EVIDENCE · OBS-47 (pinned)</div>' : ''}</div>
    ${state.pinned ? '' : '<button class="pw-ghost" data-act="pin">Pin OBS-47 to the evidence board</button>'}
    <p style="margin-top:16px"><b>What this case showed:</b> a checksum catches <em>damage</em>, not <em>forgery or replay</em>. Fragment #08 passed its check but came from an old session, and it would have sent the rescue team to the wrong place. A valid check is not proof of origin or freshness.</p>
    <div class="pw-row" style="margin-top:14px"><button class="pw-btn" data-act="case02">Investigate the phone →</button><button class="pw-ghost" data-act="replay">Play again</button><button class="pw-ghost" data-act="close">Back to the sea</button></div>`;
  }
  root.innerHTML = shell(h);
  if (state.stage === 1) { renderPk(); renderTool(); }
  root.scrollTop = 0;
  const heading = root.querySelector('#pw-t'); if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({preventScroll:true}); }
}
function renderPk() {
  $('#pw-pk').innerHTML = PK.map(p => `<button class="pw-pk" data-pk="${p.id}" aria-pressed="${p.id === state.sel}"><span>#0${p.id}</span><span>${p.ses}</span><span>s${p.seq}</span><span>${p.bytes.join(' ')}</span></button>`).join('');
  const p = PK.find(x => x.id === state.sel);
  $('#pw-ins').textContent = p ? `Fragment #0${p.id}\nReceived: ${p.t}\nSession:  ${p.ses}\nEpoch:    ${p.ep}\nSequence: ${p.seq}\nBytes:    ${p.bytes.join(' ')}\nCheck:    ${p.check}` : 'Select a fragment.';
}
function renderTool() { $('#pw-tool').textContent = `Accumulator: ${H2(state.acc)}` + (state.steps.length ? '\n' + state.steps.join('\n') : ''); }
function fb(msg, ok) {
  const e = $('#pw-fb'); e.className = 'pw-fb' + (ok ? ' ok' : ''); e.textContent = msg;
  if (ok) { const b = document.createElement('button'); b.className = 'pw-btn'; b.dataset.act = 'next'; b.textContent = 'Continue →'; b.style.marginLeft = '12px'; e.appendChild(b); b.focus(); }
}

// ---------- checks ----------
function submit1() {
  const v = [1,2,3,4].map(i => +$('#pw-s' + i).value);
  if (v.includes(0)) return fb('Fill all four slots.');
  for (let i = 0; i < 4; i++) {
    const p = PK.find(x => x.id === v[i]);
    if (p.seq !== i + 1) return fb(`Slot ${i + 1} holds a fragment with sequence ${p.seq}. Order by sequence number.`);
  }
  for (let i = 0; i < 4; i++) if (!SOLUTION[i].includes(v[i])) return fb(`Slot ${i + 1}: that fragment cannot be trusted. Check its session, its epoch and its check byte.`);
  fb('Transmission rebuilt.', true);
}
function submit2() {
  if (norm($('#pw-be').value) !== 'p03') return fb('Beacon ID not recognised. Decode the third fragment with the ASCII card.');
  if (norm($('#pw-ti').value) !== '1912') return fb('Time not recognised. Decode the last fragment with the ASCII card.');
  if (!state.loc) return fb('Pick a location on the map.');
  if (state.loc === 'Sheltered inlet') return fb('P03 was heard there, but at a different time than the message says.');
  if (state.loc !== 'East jetty') return fb('That receiver heard a different beacon at that time.');
  fb('Location confirmed.', true);
}

// ---------- events ----------
function open() { Object.assign(state, { stage: 0, sel: 0, acc: 0, steps: [], hints: [0,0], loc: '', pinned: false, guideCollapsed: false }); root.hidden = false; render(); }
function close() { root.hidden = true; launch.focus(); }
launch.addEventListener('click', open);
function selectSpot(g) {
  state.loc = g.dataset.spot;
  root.querySelectorAll('.pw-spot').forEach(s => s.setAttribute('aria-pressed', s === g));
  $('#pw-loc').textContent = 'Selected: ' + state.loc; if (!state.hints[1]) $('#pw-guide-line').textContent = 'A location is selected. Check that both the beacon ID and time agree with the log.';
}
root.addEventListener('click', e => {
  const pk = e.target.closest('[data-pk]'); if (pk) { state.sel = +pk.dataset.pk; renderPk(); if (!state.hints[0]) $('#pw-guide-line').textContent = `Fragment #0${state.sel} selected. Check the details on the receiver.`; return; }
  const sp = e.target.closest('[data-spot]'); if (sp) { selectSpot(sp); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'case02') { root.hidden = true; window.dispatchEvent(new Event('tidelock:open-case02')); }
  else if (a === 'close') close();
  else if (a === 'next') { state.stage++; if (state.stage === 1 && window.matchMedia('(max-width: 600px)').matches) state.guideCollapsed = true; if (state.stage === 3) state.guideCollapsed = false; render(); }
  else if (a === 'replay') open();
  else if (a === 'pin') { state.pinned = true; render(); }
  else if (a === 'submit1') submit1();
  else if (a === 'submit2') submit2();
  else if (a === 'xorreset') { state.acc = 0; state.steps = []; renderTool(); }
  else if (a === 'xor') {
    const raw = $('#pw-b').value.trim();
    if (!/^[0-9a-fA-F]{1,2}$/.test(raw)) { $('#pw-tool').textContent = 'Enter one byte in hex, like 4F.'; return; }
    const n = parseInt(raw, 16), prev = state.acc; state.acc ^= n;
    state.steps.push(`${H2(prev)} ⊕ ${H2(n)} = ${H2(state.acc)}`); $('#pw-b').value = ''; renderTool(); if (!state.hints[0]) $('#pw-guide-line').textContent = 'Keep going through the bytes. Then compare the accumulator with the recorded check.'; $('#pw-b').focus();
  } else if (a === 'guide-toggle') {
    state.guideCollapsed = !state.guideCollapsed;
    const panel = root.querySelector('.pw-guide');
    panel.classList.toggle('is-collapsed', state.guideCollapsed);
    b.textContent = state.guideCollapsed ? 'Ask BEACON' : 'Minimize';
    b.setAttribute('aria-expanded', String(!state.guideCollapsed));
    b.setAttribute('aria-label', state.guideCollapsed ? 'Expand BEACON' : 'Minimize BEACON');
  } else if (a === 'hint') {
    const i = state.stage - 1;
    if (i < 0 || i > 1 || state.hints[i] >= 3) return;
    state.hints[i]++;
    $('#pw-guide-line').textContent = HINTS[i][state.hints[i] - 1];
    b.textContent = state.hints[i] === 1 ? 'Another hint' : state.hints[i] === 2 ? 'Reveal solution' : 'All hints shown';
    b.nextElementSibling.textContent = `Hint ${state.hints[i]} / 3`;
    if (state.hints[i] === 3) b.disabled = true;
  }
});
root.addEventListener('keydown', e => {
  const g = e.target.closest && e.target.closest('[data-spot]');
  if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectSpot(g); }
});
window.addEventListener('tidelock:case02-back', () => { root.hidden = false; root.querySelector('[data-act=case02]')?.focus(); });
document.addEventListener('keydown', e => {
  if (root.hidden) return;
  if (e.key === 'Escape') { close(); return; }
  if (e.key !== 'Tab') return;
  const f = [...root.querySelectorAll('button,input,select,summary,[tabindex="0"]')].filter(x => !x.disabled && x.getClientRects().length);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
})();
