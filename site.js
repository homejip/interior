// 가게 정보: 주문마다 프로그램이 이 칸들만 바꿔 넣는다. 비어 있으면 시안으로 보고 안내만 띄운다.
const 설정 = {
  상호: '결 인테리어',
  전화: '',            // 예: '010-1234-5678'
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
  카톡아이디: '',      // 아래쪽에 보일 채널 이름. 예: '@결인테리어'
  상담시간: '평일 9시 – 18시 · 토요일 예약 상담',
  후기시트주소: '',    // 후기 설문 응답 시트의 CSV 주소. 비면 후기 칸은 시안 예시만
  시안: true,          // 실제 홈페이지는 false: 예시 사례·후기와 안내 글이 모두 숨는다
  // 문의 설문지(응답은 사장님만 보는 비공개 시트로 감)
  문의주소: 'https://docs.google.com/forms/d/e/1FAIpQLSctYIpBGI5kf5Zvs1ht-JTirmfKJcQkHqs6fZQgxNWnpULXZQ/formResponse',
  문의칸: {이름:'entry.153067804', 연락처:'entry.1494595858', 지역:'entry.505026068', 평수:'entry.1393167130',
          공사:'entry.1314344514', 시기:'entry.931508114', 말:'entry.1674167249', 동의:'entry.1960780996'},
};

// 아래 작은 알림
function 알림(글) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = 글; t.classList.add('on'); clearTimeout(t._타이머); t._타이머 = setTimeout(() => t.classList.remove('on'), 2600);
}

// 카톡·전화 단추: 값이 있으면 바로 연결, 없으면(시안) 안내
document.querySelectorAll('[data-go]').forEach(a => {
  const 종류 = a.dataset.go;
  const 주소 = 종류 === '전화' ? (설정.전화 && 'tel:' + 설정.전화.replace(/[^\d+]/g, '')) : 설정.카톡;
  if (주소) { a.href = 주소; if (종류 === '카톡') { a.target = '_blank'; a.rel = 'noopener'; } }
  else { a.href = '#'; a.addEventListener('click', e => { e.preventDefault(); 알림('시안이라 비어 있어요. 실제 홈페이지에서는 사장님 ' + (종류 === '전화' ? '전화번호' : '카카오톡 채널') + '로 바로 이어집니다.'); }); }
});

// 실제 홈페이지면 예시 안내 글을 숨긴다
if (!설정.시안) document.documentElement.classList.add('real');

// 로고: 상호 첫 낱말은 굵게, 나머지는 가늘게
document.querySelectorAll('.logo').forEach(l => {
  const [앞, ...뒤] = 설정.상호.split(' '); l.textContent = 앞;
  if (뒤.length) { const s = document.createElement('span'); s.textContent = 뒤.join(' '); l.append(s); }
});

// [data-set] 자리: 값이 있으면 넣고, 실제 홈페이지인데 비었으면 그 줄을 숨긴다
document.querySelectorAll('[data-set]').forEach(el => {
  const v = 설정[el.dataset.set];
  if (v) el.textContent = v;
  else if (!설정.시안 && el.dataset.hide) { const 줄 = el.closest(el.dataset.hide); if (줄) 줄.hidden = true; }
});

// 첫 화면 믿을 거리 한 줄
(function () {
  const 줄 = document.getElementById('trust'); if (!줄) return;
  const 것들 = [
    [설정.등록, v => v + ' 등록', '[등록 업종] 등록'],
    [설정.지역, v => v + ' 시공', '[지역] 시공'],
    [설정.경력, v => '경력 ' + v + '년', '경력 [00]년'],
    [설정.AS, v => '무상 A/S ' + v + '년', '무상 A/S [0]년'],
  ];
  것들.forEach(([v, 글, 자리]) => {
    if (!v && !설정.시안) return;
    const li = document.createElement('li'); li.textContent = v ? 글(v) : 자리; if (!v) li.className = 'slot'; 줄.append(li);
  });
  if (!줄.children.length) 줄.hidden = true;
})();

// 오시는 길 지도: 주소가 있으면 구글 지도(열쇠 필요 없음)와 네이버·카카오 지도 단추
(function () {
  const 칸 = document.getElementById('mapbox'); if (!칸) return;
  const 주소 = 설정.주소;
  if (!주소) { if (!설정.시안) { 칸.closest('section').hidden = true; } return; }
  const q = encodeURIComponent(주소);
  const f = document.createElement('iframe');
  f.title = 설정.상호 + ' 위치 지도'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
  f.src = 'https://maps.google.com/maps?q=' + q + '&z=16&output=embed';
  칸.textContent = ''; 칸.append(f);
  const 단추 = document.getElementById('mapbtns');
  if (단추) [['네이버 지도', 'https://map.naver.com/p/search/' + q], ['카카오맵', 'https://map.kakao.com/link/search/' + q]].forEach(([이름, 길]) => {
    const a = document.createElement('a'); a.textContent = 이름 + ' →'; a.href = 길; a.target = '_blank'; a.rel = 'noopener'; 단추.append(a);
  });
})();
