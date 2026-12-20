/* 하운드 공통 조각 1.00 (2026-12-20, 3단계. 팀장님 "좋아 2차대로")
   원본은 C:\Hound\_공통디자인\hound-ui.js 하나. 프로그램에는 그대로 복사해 넣고 hound-base.css 다음에 불러온다.
   고칠 때는 원본을 고치고 버전을 올린 뒤 다시 복사한다. 프로그램마다 고쳐 쓰지 않는다.
   시안: C:\Hound\_시험자료\시안_1219_디자인\3단계\시안_공통조각.html (2차)

   쓰는 법
     HUI.toast('저장했어요')                                  됐을 때, 3초 뒤 사라짐
     HUI.toast('확인 필요 1건', {kind:'check', action:{label:'보기', fn}})   직접 닫을 때까지 남음
     HUI.toast('저장 못 함', {kind:'error', detail:'마이박스(N:) 연결이 끊겼어요', action:{label:'다시', fn}})
     HUI.toast('엑셀에 잘못 적힌 값 3개', {kind:'check', list:['…','…']})  [보기]를 누르면 목록
     HUI.undo('할 일 1개를 지웠어요', async () => {...})         10초 동안 [되돌리기]
     await HUI.confirm({title:'2026가단3333 사건을 지울까요?', body:'기일 4건도 함께 지워집니다.', ok:'사건 지우기', danger:true})  → true/false
     await HUI.choose({title:'다른 PC에서 메모를 먼저 고쳤어요', body:'…', choices:[{label:'그쪽 메모 쓰기', value:'theirs'}, {label:'내 메모로 저장', value:'mine', main:true}]})  → value 또는 null(닫기)
     await HUI.ask({title:'폴더 이름 바꾸기', value:'지금 값', ok:'바꾸기'})  → 글 또는 null
     HUI.fieldError(입력칸, '이름을 적어 주세요')                 칸을 빨갛게, 커서를 그 칸으로, 알림 한 줄
     HUI.combo(입력칸, 항목들 또는 (q)=>항목들, {onPick, custom:true})   항목: '이름' 또는 {label, sub, value}
     HUI.noDot(글)                                             가운데점을 쉼표로(사건명, 법률 이름 원문에는 쓰지 않는다)
     HUI.setBottom(px)                                         화면 아래 단추 줄이 있으면 알림을 그만큼 위로
   색은 hound-base.css 변수를 쓴다. 데일리는 --hui-* 변수만 덮어 말차 색으로(아래 DAILY 참고). */
(function () {
  'use strict';
  if (window.HUI) return;
  const VER = '1.00';
  const CSS = `
:root{--hui-ok-bg:var(--h-navy,#14213D);--hui-ok-fg:var(--h-on-navy,#F2F5FA);--hui-ok-link:var(--h-sky,#ADC7E9);
--hui-chk-bg:var(--h-check,#FFF4CC);--hui-chk-line:#E9D48A;--hui-err:var(--h-due,#D92D20);--hui-ink:var(--h-ink,#1A2233);
--hui-muted:var(--h-muted,#5B6676);--hui-line:var(--h-line,#DDE3EA);--hui-card:#fff;--hui-main:var(--h-navy,#14213D);
--hui-sel:var(--h-sky,#ADC7E9);--hui-sel-fg:var(--h-navy,#14213D);--hui-r:var(--h-r,4px);--hui-r-toast:var(--h-r,4px);--hui-bottom:20px;
--hui-font:var(--h-font,"Malgun Gothic",sans-serif);--hui-fs:var(--h-fs-base,14px);--hui-btn-h:var(--h-btn-h,32px)}
.hui-stack{position:fixed;left:50%;bottom:var(--hui-bottom);transform:translateX(-50%);display:flex;flex-direction:column-reverse;gap:10px;z-index:2147483000;pointer-events:none;width:min(480px,calc(100vw - 32px));align-items:center}
.hui-t{pointer-events:auto;display:flex;align-items:center;gap:12px;min-height:44px;padding:10px 14px;border-radius:var(--hui-r-toast);box-shadow:0 4px 14px rgba(20,33,61,.18);width:100%;font:var(--hui-fs)/1.5 var(--hui-font);color:var(--hui-ink);animation:hui-in .16s ease-out}
@keyframes hui-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.hui-t.ok{background:var(--hui-ok-bg);color:var(--hui-ok-fg)}
.hui-t.check{background:var(--hui-chk-bg);border:1px solid var(--hui-chk-line)}
.hui-t.error{background:var(--hui-card);border:1px solid var(--hui-line);border-left:4px solid var(--hui-err)}
.hui-t .m{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hui-t.error .m b{color:var(--hui-err);margin-right:6px}
.hui-t .a{font-weight:700;white-space:nowrap;cursor:pointer;background:none;border:0;padding:0;font:inherit;font-weight:700;color:var(--hui-main);text-decoration:underline}
.hui-t.ok .a{color:var(--hui-ok-link);text-decoration:none}
.hui-t .x{width:22px;height:22px;display:grid;place-items:center;cursor:pointer;background:none;border:0;padding:0;color:inherit;opacity:.75}
.hui-t .x:hover{opacity:1}
.hui-t .n{font-size:12px;opacity:.75;white-space:nowrap}
.hui-list{pointer-events:auto;width:100%;max-height:40vh;overflow:auto;background:var(--hui-card);border:1px solid var(--hui-line);border-radius:var(--hui-r);padding:6px 12px;box-shadow:0 4px 14px rgba(20,33,61,.12);font:var(--hui-fs)/1.5 var(--hui-font);color:var(--hui-ink)}
.hui-list div{padding:4px 0;border-bottom:1px solid #EEF1F5}.hui-list div:last-child{border-bottom:0}
.hui-dim{position:fixed;inset:0;background:rgba(20,33,61,.35);display:grid;place-items:center;z-index:2147483100;animation:hui-fade .12s}
@keyframes hui-fade{from{opacity:0}to{opacity:1}}
.hui-dlg{background:var(--hui-card);border-radius:var(--hui-r);width:min(480px,calc(100vw - 32px));box-shadow:0 10px 30px rgba(20,33,61,.25);font:var(--hui-fs)/1.5 var(--hui-font);color:var(--hui-ink)}
.hui-dlg .t{font-size:17px;font-weight:700;padding:18px 20px 6px;word-break:keep-all}
.hui-dlg .b{padding:0 20px 16px;white-space:pre-line;word-break:keep-all;max-height:50vh;overflow:auto}
.hui-dlg .b .s{color:var(--hui-muted)}
.hui-dlg .b input{width:100%;box-sizing:border-box;height:var(--h-in-h,34px);border:1px solid var(--hui-main);border-radius:var(--hui-r);padding:0 10px;font:inherit;color:inherit;outline:none;box-shadow:0 0 0 2px var(--hui-sel)}
.hui-dlg .f{display:flex;justify-content:flex-end;gap:8px;padding:12px 20px;border-top:1px solid var(--hui-line)}
.hui-btn{height:var(--hui-btn-h);padding:0 16px;border-radius:var(--hui-r);border:1px solid var(--hui-line);background:var(--hui-card);color:var(--hui-ink);font:inherit;font-weight:700;cursor:pointer;white-space:nowrap}
.hui-btn:focus-visible{outline:2px solid var(--hui-sel);outline-offset:2px}
.hui-btn.main{background:var(--hui-main);border-color:var(--hui-main);color:#fff}
.hui-btn.red{background:var(--hui-err);border-color:var(--hui-err);color:#fff}
.hui-bad{border-color:var(--hui-err)!important;box-shadow:0 0 0 1px var(--hui-err)!important}
.hui-cb{position:fixed;z-index:2147483050;background:var(--hui-card);border:1px solid var(--hui-line);border-radius:var(--hui-r);box-shadow:0 6px 18px rgba(20,33,61,.14);padding:4px 0;max-height:320px;overflow:auto;font:var(--hui-fs)/1.5 var(--hui-font);color:var(--hui-ink)}
.hui-cb div{padding:7px 12px;display:flex;justify-content:space-between;gap:12px;cursor:pointer;white-space:nowrap}
.hui-cb div.on{background:var(--hui-sel);color:var(--hui-sel-fg);font-weight:700}
.hui-cb div .s{color:var(--hui-muted);font-weight:400;font-size:13px}
.hui-cb div.cu{color:var(--hui-muted);border-top:1px solid var(--hui-line)}
@media (pointer:coarse){.hui-t{min-height:52px}.hui-t .a,.hui-t .x{min-width:44px;min-height:44px}.hui-btn{height:44px}}`;
  const X = '<svg viewBox="0 0 14 14" width="14" height="14"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="1.6"/></svg>';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let stack = null;
  function boot() {
    if (stack) return;
    const st = document.createElement('style'); st.id = 'hui-css'; st.textContent = CSS; document.head.appendChild(st);
    stack = document.createElement('div'); stack.className = 'hui-stack'; stack.setAttribute('role', 'status'); stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  const MAX = 3;
  const live = []; // {key, el, n}

  function toast(msg, o) {
    o = o || {}; boot();
    const kind = o.kind || 'ok';
    const sticky = o.sticky != null ? o.sticky : kind !== 'ok';
    const key = kind + '|' + msg + '|' + (o.detail || '');
    const same = live.find((t) => t.key === key);
    if (same) { same.n++; const n = same.el.querySelector('.n'); n.textContent = '×' + same.n; n.hidden = false; if (!sticky) arm(same, o.ms || 3000); return same.api; }
    const el = document.createElement('div'); el.className = 'hui-t ' + kind;
    const body = kind === 'error' ? `<b>${esc(msg)}</b>${esc(o.detail || '')}` : esc(msg) + (o.detail ? ' ' + esc(o.detail) : '');
    el.innerHTML = `<span class="m"></span><span class="n" hidden></span>` +
      (o.list && o.list.length ? '<button class="a" data-l>보기</button>' : '') +
      (o.action ? `<button class="a" data-a>${esc(o.action.label)}</button>` : '') +
      (sticky ? `<button class="x" title="닫기">${X}</button>` : '');
    el.querySelector('.m').innerHTML = body;
    el.title = el.querySelector('.m').textContent; // 잘린 글은 마우스를 올리면 전체
    const t = { key, el, n: 1, timer: 0 };
    const close = () => { clearTimeout(t.timer); el.remove(); if (t.listEl) t.listEl.remove(); const i = live.indexOf(t); if (i >= 0) live.splice(i, 1); };
    t.api = { close };
    if (o.action) el.querySelector('[data-a]').onclick = async () => { const keep = await o.action.fn(); if (keep !== true) close(); };
    if (o.list && o.list.length) el.querySelector('[data-l]').onclick = () => {
      if (t.listEl) { t.listEl.remove(); t.listEl = null; return; }
      t.listEl = document.createElement('div'); t.listEl.className = 'hui-list';
      t.listEl.innerHTML = o.list.map((x) => `<div>${esc(x)}</div>`).join('');
      el.after(t.listEl); // column-reverse라 알림 위에 펼쳐짐
    };
    const xb = el.querySelector('.x'); if (xb) xb.onclick = close;
    stack.prepend(el); live.push(t);
    while (live.length > MAX) { const old = live.find((x) => !x.el.matches('.error')) || live[0]; old.api.close(); }
    if (!sticky) arm(t, o.ms || 3000);
    if (kind === 'error') stack.setAttribute('aria-live', 'assertive');
    return t.api;
  }
  function arm(t, ms) {
    clearTimeout(t.timer);
    t.timer = setTimeout(t.api.close, ms);
    t.el.onmouseenter = () => clearTimeout(t.timer);
    t.el.onmouseleave = () => { t.timer = setTimeout(t.api.close, 1500); };
  }
  function undo(msg, fn, o) {
    o = o || {};
    return toast(msg, { kind: 'ok', ms: o.ms || 10000, sticky: false, action: { label: '되돌리기', fn: async () => {
      try { await fn(); toast('되돌렸어요'); } catch (e) { toast('되돌리지 못함', { kind: 'error', detail: (e && e.message) || '' }); }
    } } });
  }

  // 창(확인, 고르기, 입력) 공통. 창 위에 창이 뜨면 맨 위 창만 키를 받는다
  const open = [];
  function dialog(o, buildBody, buttons, onKey) {
    boot();
    return new Promise((res) => {
      const me = {}; open.push(me);
      const last = document.activeElement;
      const dim = document.createElement('div'); dim.className = 'hui-dim';
      const dlg = document.createElement('div'); dlg.className = 'hui-dlg'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
      dlg.innerHTML = `<div class="t"></div><div class="b"></div><div class="f"></div>`;
      dlg.querySelector('.t').textContent = o.title || '';
      buildBody(dlg.querySelector('.b'));
      const f = dlg.querySelector('.f');
      let done = false;
      const end = (v) => { if (done) return; done = true; document.removeEventListener('keydown', kd, true); open.splice(open.indexOf(me), 1); dim.remove(); if (last && last.focus) try { last.focus(); } catch (_) {} res(v); };
      buttons.forEach((b) => { const el = document.createElement('button'); el.className = 'hui-btn' + (b.cls ? ' ' + b.cls : ''); el.textContent = b.label; el.onclick = () => end(b.get ? b.get() : b.value); f.appendChild(el); b.el = el; });
      dim.appendChild(dlg); document.body.appendChild(dim);
      dim.addEventListener('mousedown', async (e) => { if (e.target !== dim) return; if (o.beforeOutside && !(await o.beforeOutside())) return; end(o.cancelValue); });
      const kd = (e) => {
        if (open[open.length - 1] !== me) return;
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(o.cancelValue); return; }
        if (e.key === 'Tab') { const fs = [...dlg.querySelectorAll('button,input')]; const i = fs.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); fs[fs.length - 1].focus(); } else if (!e.shiftKey && i === fs.length - 1) { e.preventDefault(); fs[0].focus(); } }
        if (onKey) onKey(e, end);
      };
      document.addEventListener('keydown', kd, true);
      const first = buttons.find((b) => b.focus); (o.focusEl ? o.focusEl(dlg) : (first ? first.el : f.firstChild)).focus();
    });
  }
  function bodyText(el, o) {
    if (o.body) { const p = document.createElement('div'); p.textContent = o.body; el.appendChild(p); }
    if (o.note) { const p = document.createElement('div'); p.className = 's'; p.textContent = o.note; el.appendChild(p); }
    if (o.list && o.list.length) { const l = document.createElement('div'); l.className = 'hui-list'; l.style.boxShadow = 'none'; l.style.marginTop = '8px'; l.innerHTML = o.list.map((x) => `<div>${esc(x)}</div>`).join(''); el.appendChild(l); }
    if (!el.childNodes.length) el.style.display = 'none';
  }
  // 되돌릴 수 없는 일만. 처음 눌린 곳은 [취소](Enter = 취소)
  function confirm(o) {
    o = Object.assign({ cancel: '취소', cancelValue: false }, o);
    if (!o.ok) throw new Error('HUI.confirm: ok(하는 일 이름)를 적어야 합니다. [확인] 금지');
    return dialog(o, (b) => bodyText(b, o), [
      { label: o.cancel, value: false, focus: true },
      { label: o.ok, value: true, cls: o.danger ? 'red' : 'main' },
    ]);
  }
  // 둘(셋) 중 고르기. 단추마다 하는 일 이름. 닫기 = null
  function choose(o) {
    o = Object.assign({ cancel: '닫기', cancelValue: null }, o);
    const btns = [{ label: o.cancel, value: null, focus: true }].concat((o.choices || []).map((c) => ({ label: c.label, value: c.value, cls: c.danger ? 'red' : c.main ? 'main' : '' })));
    return dialog(o, (b) => bodyText(b, o), btns);
  }
  // 입력 묻기. Enter = 확인 단추, Esc = 닫기, 고친 것이 있으면 바깥 누르기에 한 번 묻기
  function ask(o) {
    o = Object.assign({ cancel: '취소', ok: '저장', cancelValue: null }, o);
    let inp;
    const start = o.value == null ? '' : String(o.value);
    const oo = Object.assign({}, o, {
      focusEl: () => inp,
      beforeOutside: () => inp.value === start || choose({ title: '쓴 것을 버릴까요?', choices: [{ label: '버리기', value: true, danger: true }] }).then((v) => v === true),
    });
    return dialog(oo, (b) => {
      bodyText(b, { body: o.body, note: o.note }); b.style.display = '';
      inp = document.createElement('input'); inp.value = start; if (o.placeholder) inp.placeholder = o.placeholder;
      if (o.note || o.body) inp.style.marginTop = '8px';
      b.appendChild(inp); setTimeout(() => inp.select(), 0);
    }, [{ label: o.cancel, value: null }, { label: o.ok, cls: 'main', get: () => (o.noDot ? noDot(inp.value) : inp.value) }],
    (e, end) => { if (e.key === 'Enter' && document.activeElement === inp && !e.isComposing) { e.preventDefault(); end(o.noDot ? noDot(inp.value) : inp.value); } });
  }
  function fieldError(el, msg) {
    if (!el) { toast('저장 못 함', { kind: 'error', detail: msg }); return; }
    el.classList.add('hui-bad');
    const off = () => { el.classList.remove('hui-bad'); el.removeEventListener('input', off); };
    el.addEventListener('input', off);
    try { el.scrollIntoView({ block: 'center' }); el.focus(); } catch (_) {}
    toast('저장 못 함', { kind: 'error', detail: msg });
  }

  // 초성 거르기: '김민수' → 'ㄱㅁㅅ'. 띄어쓰기 무시
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const norm = (s) => String(s || '').replace(/\s+/g, '').toLowerCase();
  const cho = (s) => [...norm(s)].map((c) => { const k = c.charCodeAt(0) - 0xAC00; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; }).join('');
  const isCho = (q) => /^[ㄱ-ㅎ]+$/.test(q);
  function match(label, q) {
    q = norm(q); if (!q) return true;
    if (norm(label).includes(q)) return true;
    if ([...q].some((c) => /[ㄱ-ㅎ]/.test(c))) { // 초성이 섞이면 글자마다 초성 또는 글자 그대로
      const L = [...norm(label)], Q = [...q];
      for (let i = 0; i + Q.length <= L.length; i++) {
        if (Q.every((c, j) => (/[ㄱ-ㅎ]/.test(c) ? cho(L[i + j]) === c : L[i + j] === c))) return true;
      }
    }
    return false;
  }
  function combo(input, items, o) {
    o = o || {}; boot();
    let box = null, sel = 0, shown = [];
    const getItems = (q) => (typeof items === 'function' ? items(q) : items).map((x) => (typeof x === 'string' ? { label: x, value: x } : Object.assign({ value: x.label }, x)));
    const close = () => { if (box) { box.remove(); box = null; } };
    const pick = (it) => { close(); if (!it) return; input.value = it.custom ? input.value : it.label; if (o.onPick) o.onPick(it.custom ? { label: input.value, value: input.value, custom: true } : it); input.dispatchEvent(new Event('change', { bubbles: true })); };
    const draw = () => {
      const q = input.value;
      shown = getItems(q).filter((x) => match(x.label, q)).slice(0, o.max || 50);
      if (o.custom && q.trim()) shown.push({ label: '직접 입력: ' + q.trim(), custom: true });
      if (!shown.length) { close(); return; }
      if (!box) { box = document.createElement('div'); box.className = 'hui-cb'; document.body.appendChild(box); }
      const r = input.getBoundingClientRect();
      box.style.left = r.left + 'px'; box.style.top = r.bottom + 4 + 'px'; box.style.minWidth = r.width + 'px';
      sel = Math.min(sel, shown.length - 1);
      box.innerHTML = shown.map((x, i) => `<div class="${i === sel ? 'on' : ''}${x.custom ? ' cu' : ''}" data-i="${i}"><span>${esc(x.label)}</span>${x.sub ? `<span class="s">${esc(x.sub)}</span>` : ''}</div>`).join('');
      box.onmousedown = (e) => { const d = e.target.closest('[data-i]'); if (d) { e.preventDefault(); pick(shown[+d.dataset.i]); } };
    };
    input.setAttribute('autocomplete', 'off');
    input.addEventListener('input', () => { sel = 0; draw(); });
    input.addEventListener('focus', draw);
    input.addEventListener('blur', () => setTimeout(close, 120));
    input.addEventListener('keydown', (e) => {
      if (!box) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % shown.length; draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % shown.length; draw(); }
      else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); pick(shown[sel]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    });
    if (o.noDot) input.addEventListener('paste', () => setTimeout(() => { input.value = noDot(input.value); draw(); }, 0));
    return { close, refresh: draw };
  }
  // 가운데점을 쉼표로. 사건명, 죄명, 법률 이름 원문에는 쓰지 않는다(hound-rules 1-4)
  const noDot = (s) => String(s == null ? '' : s).replace(/\s*[·ㆍ•∙]\s*/g, ', ');
  const setBottom = (px) => document.documentElement.style.setProperty('--hui-bottom', (px || 20) + 'px');

  window.HUI = { VER, toast, undo, confirm, choose, ask, fieldError, combo, match, noDot, setBottom };
})();
/* DAILY: 데일리는 hound-ui.js 다음에 아래 값만 덮는다
:root{--hui-ok-bg:#F6F1E6;--hui-ok-fg:#1F2A17;--hui-ok-link:#D3122F;--hui-main:#1F2A17;--hui-sel:#B1C1A0;--hui-sel-fg:#1F2A17;--hui-r-toast:12px}
.hui-t.ok{border:1px solid #B1C1A0} */
