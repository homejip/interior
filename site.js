// 가게 정보: 주문마다 프로그램이 이 칸들만 바꿔 넣는다. 비어 있으면 시안으로 보고 안내만 띄운다.
const 설정 = {
  상호: '다온 인테리어',
  전화: '',            // 예: '010-1234-5678'
  문자번호: '',        // 문자를 받을 폰 번호. 비우면 전화 번호로 받는다(폰 번호일 때만 문자 단추가 보인다)
  카톡: '',            // 카카오톡 채널 채팅 주소. 예: 'http://pf.kakao.com/_abcd/chat'
  대표: '',            // 개인정보 보호책임자 이름
  주소: '',
  사업자번호: '',
  시행일: '2026년 12월 16일',
  // 믿을 거리: 사장님이 준 진짜 값만 넣는다. 빈 칸은 실제 홈페이지에서 아예 안 보인다
  등록: '',            // 예: '실내건축공사업'
  지역: '',            // 예: '서울·경기'
  경력: '',            // 시공 경력 햇수. 예: '12'
  누적: '',            // 누적 시공 건수. 예: '340'
  AS: '',              // 무상 A/S 햇수. 예: '2'
  카톡아이디: '',      // 아래쪽에 보일 채널 이름. 예: '@다온인테리어'
  상담시간: '평일 9시 – 18시 · 토요일 예약 상담',
  서버: '',            // 견적함 프로그램. 실제 홈페이지는 'box.php'. 비면 시안(문의가 안 보내지고 예시만 보임)
  시안: true,          // 실제 홈페이지는 false: 예시 사례·후기와 안내 글이 모두 숨는다
  // 문의 칸마다 견적함과 알림 메일에 보일 이름(적은 차례대로 보인다)
  문의칸: {이름:'이름', 연락처:'연락처', 지역:'지역·아파트', 평수:'평수', 공사:'원하는 공사', 시기:'희망 시기', 말:'하고 싶은 말', 동의:'동의'},
};

// 아래 작은 알림
function 알림(글) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = 글; t.classList.add('on'); clearTimeout(t._타이머); t._타이머 = setTimeout(() => t.classList.remove('on'), 2600);
}

// 실제 홈페이지면 예시 안내 글을 숨긴다
if (!설정.시안) document.documentElement.classList.add('real');

// 로고: 상호 첫 낱말은 굵게, 나머지는 가늘게
document.querySelectorAll('.logo').forEach(l => {
  const [앞, ...뒤] = 설정.상호.split(' '); l.textContent = 앞;
  if (뒤.length) { const s = document.createElement('span'); s.textContent = 뒤.join(' '); l.append(s); }
});

// 설정 값을 화면에 채운다. 사장님이 고친 값이 오면(fix.js) 다시 부른다.
function 정보채우기() {
  // 카톡·전화 단추: 값이 있으면 바로 연결, 없으면 시안은 안내를 띄우고 실제 홈페이지는 숨긴다
  document.querySelectorAll('[data-go]').forEach(a => {
    const 종류 = a.dataset.go;
    const 문자 = (설정.문자번호 || 설정.전화 || '').replace(/[^\d]/g, '');
    const 주소 = 종류 === '전화' ? (설정.전화 && 'tel:' + 설정.전화.replace(/[^\d+]/g, '')) : 종류 === '문자' ? (/^01\d{8,9}$/.test(문자) && 'sms:' + 문자) : (/^https?:\/\//.test(설정.카톡) && 설정.카톡);
    a.onclick = null; a.removeAttribute('target'); a.href = 주소 || '#'; a.hidden = !주소 && !설정.시안;
    if (주소) {
      if (종류 === '카톡') { a.target = '_blank'; a.rel = 'noopener'; }
      // 문자는 폰에서만 열린다. PC에서는 번호를 알려 준다
      else if (종류 === '문자' && !matchMedia('(pointer:coarse)').matches) a.onclick = e => { e.preventDefault(); 알림('문자는 폰에서 보내실 수 있어요. ' + (설정.문자번호 || 설정.전화)); };
    }
    else a.onclick = e => { e.preventDefault(); 알림('시안이라 비어 있어요. 실제 홈페이지에서는 사장님 ' + ({전화: '전화번호', 문자: '문자'}[종류] || '카카오톡 채널') + '로 바로 이어집니다.'); };
  });

  // [data-set] 자리: 값이 있으면 넣고, 실제 홈페이지인데 비었으면 그 줄을 숨긴다
  document.querySelectorAll('[data-set]').forEach(el => {
    if (el._처음 == null) el._처음 = el.textContent;
    const v = 설정[el.dataset.set];
    el.textContent = v || el._처음;
    const 줄 = el.dataset.hide && el.closest(el.dataset.hide);
    if (줄 && !설정.시안) 줄.hidden = [줄, ...줄.querySelectorAll('[data-set]')].some(x => x.dataset.set && x.closest(x.dataset.hide || '_') === 줄 && !설정[x.dataset.set]);
  });

  // 첫 화면 믿을 거리 한 줄
  const 믿을 = document.getElementById('trust');
  if (믿을) {
    믿을.textContent = '';
    [
      [설정.등록, v => v + ' 등록', '[등록 업종] 등록'],
      [설정.지역, v => v + ' 시공', '[지역] 시공'],
      [설정.경력, v => '경력 ' + v + '년', '경력 [00]년'],
      [설정.AS, v => '무상 A/S ' + v + '년', '무상 A/S [0]년'],
    ].forEach(([v, 글, 자리]) => {
      if (!v && !설정.시안) return;
      const li = document.createElement('li'); li.textContent = v ? 글(v) : 자리; if (!v) li.className = 'slot'; 믿을.append(li);
    });
    믿을.hidden = !믿을.children.length;
  }

  // 오시는 길 지도: 주소가 있으면 구글 지도(열쇠 필요 없음)와 네이버·카카오 지도 단추
  const 칸 = document.getElementById('mapbox'), 주소 = 설정.주소 || '';
  if (칸 && 칸._주소 !== 주소) {
    if (칸._주소 == null) 칸._처음 = [...칸.childNodes];
    칸._주소 = 주소;
    칸.closest('section').hidden = !주소 && !설정.시안;
    const 단추 = document.getElementById('mapbtns'); if (단추) 단추.textContent = '';
    칸.replaceChildren(...(주소 ? [] : 칸._처음));
    if (주소) {
      const q = encodeURIComponent(주소);
      const f = document.createElement('iframe');
      f.title = 설정.상호 + ' 위치 지도'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      f.src = 'https://maps.google.com/maps?q=' + q + '&z=16&output=embed';
      칸.append(f);
      if (단추) [['네이버 지도', 'https://map.naver.com/p/search/' + q], ['카카오맵', 'https://map.kakao.com/link/search/' + q]].forEach(([이름, 길]) => {
        const a = document.createElement('a'); a.textContent = 이름 + ' →'; a.href = 길; a.target = '_blank'; a.rel = 'noopener'; 단추.append(a);
      });
    }
  }
}
정보채우기();

// 12-25 첫 화면 사진 위에 짧은 영상을 겹친다. 사진이 원래 것일 때만. 사장님이 사진을 바꾸면 영상은 빠진다
(() => {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData) return;
  const 세로 = matchMedia('(orientation:portrait)').matches ? 'p' : '';
  const 짝 = {'img/photo-1604578762246-41134e37f9cc.jpg': 'img/v_dining', 'img/photo-1723748972084-4124765e0a55.jpg': 'img/v_living'};
  document.querySelectorAll('.hero .slide img').forEach(그림 => {
    const 처음 = 그림.getAttribute('src'), 길 = 짝[처음];
    if (!길) return;
    const 장 = 그림.closest('.slide');
    const v = document.createElement('video');
    v.className = 'vid'; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.src = 길 + 세로 + '.mp4';
    v.setAttribute('aria-hidden', 'true');
    v.addEventListener('playing', () => v.classList.add('on'));
    v.addEventListener('error', () => v.remove());
    그림.after(v);
    const 맞춤 = () => { if (!v.isConnected) return; if (장.classList.contains('on')) v.play().catch(() => {}); else v.pause(); };
    new MutationObserver(맞춤).observe(장, {attributes: true, attributeFilter: ['class']});
    맞춤();
    new MutationObserver(() => { if (그림.getAttribute('src') !== 처음) v.remove(); }).observe(그림, {attributes: true, attributeFilter: ['src']});
  });
})();
