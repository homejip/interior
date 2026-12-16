// 사장님이 고친 내용을 홈페이지에 입힌다. 업종이 달라도 그대로 쓴다(고칠 곳 목록은 fields.js).
// 자료 모양: {값: {칸키: 글}, 끔: {구역키나 묶음키: true}} — 고친 것만 들어 있고, 없으면 원래 글·사진.
// 주소 끝에 ?edit 가 붙으면 "고치기" 화면 안의 미리보기로 움직인다.
(function () {
  const 고치는중 = new URLSearchParams(location.search).has('edit') && window.parent !== window;
  const 저장이름 = '홈페이지고침:' + new URL('.', location.href).pathname;   // 시안 체험용(이 기기에만 남음)
  const 처음설정 = {...설정};
  const 칸들 = [];        // 모든 칸을 한 줄로: {칸, 구역, 묶음, el, 처음}
  const 끌것들 = [];      // 켜고 끌 수 있는 것: {키, el, 구역인가}

  // 글 읽기·넣기: 줄바꿈은 <br>, 나머지는 언제나 글자로만 넣는다(코드가 실행되지 않게)
  const 글읽기 = el => [...el.childNodes].map(n => n.nodeName === 'BR' ? '\n' : n.textContent).join('').trim();
  const 글넣기 = (el, 글) => { el.textContent = ''; 글.split('\n').forEach((줄, i) => { if (i) el.append(document.createElement('br')); el.append(줄); }); };
  const 사진됨 = v => /^(data:image\/(jpeg|png|webp);base64,|https:\/\/(drive|lh3)\.google(usercontent)?\.com\/)/.test(v);

  고칠곳.forEach(구역 => {
    const 곳 = document.querySelector(구역.자리);
    if (!구역.늘켬) 끌것들.push({키: 구역.키, el: 곳, 구역: true, 메뉴: 곳 && 곳.id || 구역.키});
    const 담기 = (칸, 안, 묶음) => {
      const el = 칸.설정 ? null : 안 === document ? document.querySelector(칸.자리) : 안 && (칸.자리 ? 안.querySelector(칸.자리) : 안);
      const 처음 = 칸.설정 ? (처음설정[칸.키] || '') : !el ? '' : 칸.꼴 === '사진' ? el.getAttribute('src') : 칸.속성 ? (el.getAttribute(칸.속성) || '') : 글읽기(el);
      칸들.push({칸, 구역, 묶음, el, 처음, 처음설명: el && el.alt});
    };
    구역.칸.forEach(x => {
      if (!x.묶음) return 담기(x, document);
      const 안 = document.querySelector(x.자리);
      if (x.끄기) 끌것들.push({키: x.묶음, el: 안});
      x.칸.forEach(칸 => 담기(칸, 안, x));
    });
  });

  function 입히기(자료) {
    const 값 = (자료 && 자료.값) || {}, 끔 = (자료 && 자료.끔) || {};
    let 설정바뀜 = false;
    칸들.forEach(({칸, el, 처음, 처음설명}) => {
      const 고침 = typeof 값[칸.키] === 'string', v = 고침 ? 값[칸.키] : 처음;
      if (칸.설정) { if (설정[칸.키] !== v) { 설정[칸.키] = v; 설정바뀜 = true; } return; }
      if (!el) return;
      if (칸.꼴 === '사진') {
        const 쓸 = 고침 && 사진됨(v) ? v : 처음;
        if (el.getAttribute('src') !== 쓸) { el.referrerPolicy = 'no-referrer'; el.onerror = 쓸 === 처음 ? null : () => { el.onerror = null; el.src = 처음; el.alt = 처음설명; }; el.src = 쓸; el.alt = 쓸 === 처음 ? 처음설명 : '가게 사진'; el.toggleAttribute('data-mine', 쓸 !== 처음); }
      } else if (칸.속성) el.setAttribute(칸.속성, v);
      else if (글읽기(el) !== v) { 글넣기(el, v); el.classList.toggle('fix-off', !v); }
    });
    끌것들.forEach(x => {
      const 꺼짐 = !!끔[x.키];
      if (x.el) x.el.classList.toggle('fix-off', 꺼짐);
      if (x.구역) {
        document.documentElement.classList.toggle('off-' + x.메뉴, 꺼짐);
        document.querySelectorAll(`a[href$="#${x.메뉴}"]`).forEach(a => a.classList.toggle('fix-off', 꺼짐));
      }
    });
    if (설정바뀜) 정보채우기();
    dispatchEvent(new Event('고침'));
  }

  // 실제 홈페이지: 사장님이 저장한 것을 구글 시트(A2 한 칸)에서 읽어 입힌다.
  // 지난번에 읽은 것을 먼저 입히고, 처음 온 손님은 옛 글이 잠깐 보이지 않게 최대 1.5초만 기다린다.
  function 구글에서읽기() {
    const 이름 = '홈페이지내용:' + 설정.고침시트, 화면 = document.documentElement;
    let 지난 = null; try { 지난 = localStorage.getItem(이름); if (지난) 입히기(JSON.parse(지난)); } catch { 지난 = null; }
    const 보이기 = () => 화면.classList.remove('fix-wait');
    if (!지난) { 화면.classList.add('fix-wait'); setTimeout(보이기, 1500); }
    fetch('https://docs.google.com/spreadsheets/d/' + 설정.고침시트 + '/gviz/tq?tqx=out:csv&headers=1&range=A1:A2', {cache: 'no-store'})
      .then(r => r.ok ? r.text() : Promise.reject(r.status))
      .then(글 => {
        const i = 글.indexOf('{'), 새것 = i < 0 ? '{}' : 글.slice(i, 글.lastIndexOf('}') + 1).replace(/""/g, '"');
        const 자료 = JSON.parse(새것);
        if (새것 !== 지난) 입히기(자료);
        try { localStorage.setItem(이름, 새것); } catch {}
      })
      .catch(() => {})   // 못 읽으면 지금 보이는 그대로 둔다
      .finally(보이기);
  }

  if (!고치는중) {
    if (설정.고침시트) return 구글에서읽기();
    if (!설정.시안) return;
    const 읽기 = () => { try { return JSON.parse(localStorage.getItem(저장이름)); } catch { return null; } };
    const 띠 = document.createElement('div'); 띠.className = 'fix-bar'; 띠.hidden = true;
    const 글 = document.createElement('span'); 글.textContent = '체험에서 고친 모습이에요';
    const 단추 = document.createElement('button'); 단추.type = 'button'; 단추.textContent = '처음 시안으로';
    단추.onclick = () => { localStorage.removeItem(저장이름); 맞추기(); };
    띠.append(글, 단추); document.body.append(띠);
    const 맞추기 = () => { const 자료 = 읽기(); 입히기(자료); 띠.hidden = !자료; };
    if (읽기()) 맞추기();
    addEventListener('storage', e => { if (e.key === 저장이름 || e.key === null) 맞추기(); });
    return;
  }

  // ── 고치기 화면 안의 미리보기 ──
  document.documentElement.classList.add('fix-edit');
  const 말하기 = x => parent.postMessage({고치기: true, ...x}, '*');
  const 곳찾기 = x => x.el || (x.칸.보임 && document.querySelector(x.칸.보임)) || document.querySelector(`[data-set="${x.칸.키}"], [data-go="${x.칸.키}"]`) || document.querySelector(x.구역.자리);
  addEventListener('message', e => {
    if (e.source !== parent || !e.data || !e.data.고치기) return;
    if (e.data.자료) 입히기(e.data.자료);
    if (e.data.가기) {
      document.querySelectorAll('.fix-now').forEach(x => x.classList.remove('fix-now'));
      const x = 칸들.find(x => x.칸.키 === e.data.가기), 구역 = 고칠곳.find(g => g.키 === e.data.가기);
      const el = x ? 곳찾기(x) : 구역 && document.querySelector(구역.자리);
      if (!el) return;
      const 장 = el.closest('.slide'); if (장) dispatchEvent(new CustomEvent('사진보기', {detail: 장}));
      if (x) (장 ? 장.parentElement : el).classList.add('fix-now');
      el.scrollIntoView({behavior: e.data.바로 ? 'instant' : 'smooth', block: 구역 ? 'start' : 'center', inline: 'center'});
    }
  });
  // 누른 곳을 고치기 화면에 알려 준다. 다른 쪽으로 넘어가지는 않는다.
  addEventListener('click', e => {
    let t = e.target;
    if (t.closest('button')) return;
    e.preventDefault(); e.stopPropagation();
    const 장 = t.closest('.slide'); if (장) t = 장.parentElement.querySelector('.slide.on img');
    const 글자 = t.closest('[data-set]'), 걸기 = t.closest('[data-go]');
    const 키 = 글자 ? 글자.dataset.set : 걸기 ? 걸기.dataset.go : '';
    const 맞는 = 칸들.find(x => x.칸.설정 && x.칸.키 === 키) || 칸들.find(x => x.el && !x.칸.속성 && x.el.contains(t))
              || 칸들.find(x => x.el && x.칸.꼴 === '사진' && x.묶음 && document.querySelector(x.묶음.자리).contains(t));
    const 구역 = 맞는 ? 맞는.구역 : 고칠곳.find(g => document.querySelector(g.자리)?.contains(t));
    if (구역) 말하기({고름: 맞는 ? 맞는.칸.키 : '', 구역: 구역.키});
  }, true);
  const 전체주소 = v => v ? new URL(v, location.href).href : '';
  말하기({준비: true, 상호: 설정.상호, 시안: !!설정.시안, 고칠곳: JSON.parse(JSON.stringify(고칠곳)),
         처음: Object.fromEntries(칸들.map(x => [x.칸.키, x.칸.꼴 === '사진' ? 전체주소(x.처음) : x.처음]))});
})();
