/* QR로 만나는 화학 — 화면 그리기 (보통은 수정할 필요 없어요)
   - 목차: 주소 끝에 아무것도 없을 때 (예: .../chem-qr/)
   - 물질 페이지: 주소 끝에 ?s=물질id (예: .../chem-qr/?s=h2o2)
   내용은 모두 data.js에서 가져와요. */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var LIST = window.SUBSTANCES || [];

  var PICTO = {
    exclamation: ['❗', '느낌표 · 자극이나 주의가 필요해요'],
    corrosive: ['🧪', '부식성 · 피부와 눈에 심한 손상'],
    flame: ['🔥', '인화성 · 불꽃을 가까이하지 않기'],
    oxidizer: ['⭕', '산화성 · 불에 타는 물질과 따로 두기'],
    health: ['🫁', '건강 유해 · 들이마시거나 삼키지 않기'],
    environment: ['🐟', '환경 유해 · 하수구에 버리지 않기'],
    none: ['✅', '라벨에 그림문자 없음']
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function byId(id) {
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].id === id) return LIST[i];
    }
    return null;
  }

  function isChecked(s) { return s.status === 'checked'; }

  function ul(arr) {
    if (!arr || !arr.length) return '<p class="muted">내용 준비 중이에요.</p>';
    return '<ul>' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  }

  /* 읽음 표시는 이 폰에만 저장돼요. 저장이 막혀 있어도 페이지는 정상 동작해요. */
  function getDone() {
    try { return JSON.parse(localStorage.getItem('chemqr_done') || '{}'); } catch (e) { return {}; }
  }
  function setDone(id, on) {
    try {
      var d = getDone();
      if (on) d[id] = 1; else delete d[id];
      localStorage.setItem('chemqr_done', JSON.stringify(d));
    } catch (e) { /* 저장 불가 시 무시 */ }
  }

  function disclaimer() {
    return '<p class="warn">이 페이지는 학습용 안내예요. 실험 전에는 꼭 병 라벨과 제조사 MSDS를 확인하고, 선생님 안내를 따르세요.</p>';
  }

  /* ---------- 목차 ---------- */
  function renderIndex() {
    document.title = 'QR로 만나는 화학';
    var done = getDone();
    var h = '<h1>QR로 만나는 화학</h1>' +
      '<p class="lead">물질을 눌러 3D 구조와 안전 정보를 확인해요.</p>';
    var CH = window.CHAPTERS || [];
    if (CH.length) {
      h += '<h2>교과서 단원</h2><ul class="cards">' + CH.map(function (c) {
        return '<li><a class="card" href="' + encodeURI(c.file) + '">' +
          '<span class="card-main"><b>' + esc(c.title) + '</b><small>' + esc(c.sub || '') + '</small></span>' +
          '<span class="card-side"><em class="badge">시뮬레이션</em></span></a></li>';
      }).join('') + '</ul><h2>시약 안전카드</h2>';
    }
    if (!LIST.length) {
      h += '<p class="muted">아직 등록된 물질이 없어요.</p>';
    } else {
      h += '<ul class="cards">' + LIST.map(function (s) {
        return '<li><a class="card" href="?s=' + encodeURIComponent(s.id) + '">' +
          '<span class="card-main"><b>' + esc(s.name) + '</b><small>' + esc(s.formula || '') + '</small></span>' +
          '<span class="card-side">' +
          (isChecked(s) ? '' : '<em class="badge draft">검수 전</em>') +
          (done[s.id] ? '<em class="badge ok">✓ 읽음</em>' : '') +
          '</span></a></li>';
      }).join('') + '</ul>';
    }
    h += disclaimer();
    app.innerHTML = h;
  }

  /* ---------- 없는 주소 ---------- */
  function renderNotFound(id) {
    document.title = '찾을 수 없어요 · QR로 만나는 화학';
    app.innerHTML = '<h1>페이지를 찾을 수 없어요</h1>' +
      '<p class="lead">“' + esc(id) + '” 물질은 아직 등록되지 않았어요.</p>' +
      '<p><a class="back" href="./">← 목차로 가기</a></p>';
  }

  /* ---------- 3D ---------- */
  function init3D(cid) {
    var box = document.getElementById('viewer');
    var hint = document.getElementById('viewer-hint');
    var link = 'https://pubchem.ncbi.nlm.nih.gov/compound/' + encodeURIComponent(cid);
    var loaded = false;

    function fail() {
      if (loaded) return;
      box.className = 'viewer failed';
      box.innerHTML = '';
      hint.innerHTML = '3D를 불러오지 못했어요. 인터넷 연결을 확인하거나 ' +
        '<a href="' + link + '" target="_blank" rel="noopener">PubChem에서 보기</a>';
    }

    if (!window.$3Dmol) { fail(); return; }
    try {
      var viewer = $3Dmol.createViewer(box, { backgroundColor: '#232a3b' });
      $3Dmol.download('cid:' + cid, viewer, {}, function () {
        loaded = true;
        viewer.setStyle({}, { stick: { radius: 0.15 }, sphere: { scale: 0.3 } });
        viewer.zoomTo();
        viewer.render();
        hint.textContent = '손가락으로 돌려 보고, 두 손가락으로 확대해요.';
      });
      setTimeout(fail, 12000);
    } catch (e) {
      fail();
    }
  }

  /* ---------- 물질 페이지 ---------- */
  function renderSubstance(s) {
    document.title = s.name + ' · QR로 만나는 화학';
    var h = '<a class="back" href="./">← 목차</a>';
    h += '<h1>' + esc(s.name) + '</h1>';
    h += '<p class="meta"><span class="formula">' + esc(s.formula || '') + '</span>' +
      (s.type ? '<span class="chip">' + esc(s.type) + '</span>' : '') +
      (isChecked(s)
        ? '<span class="badge ok">선생님 검수 완료' + (s.reviewed ? ' · ' + esc(s.reviewed) : '') + '</span>'
        : '<span class="badge draft">검수 전 초안</span>') +
      '</p>';
    h += '<p class="lead">' + esc(s.summary || '') + '</p>';

    /* 3D */
    h += '<section><h2>3D로 보기</h2>';
    if (s.cid) {
      h += '<div id="viewer" class="viewer" role="img" aria-label="' + esc(s.name) + ' 3D 구조"></div>' +
        '<p class="hint" id="viewer-hint">불러오는 중이에요…</p>' +
        '<p class="legend">색: 빨강 = 산소(O) · 흰색 = 수소(H) · 회색 = 탄소(C) · 파랑 = 질소(N)</p>';
    } else {
      h += '<div class="no3d">' + esc(s.no3dNote || '이 물질의 3D 구조는 준비 중이에요.') + '</div>';
    }
    h += '</section>';

    /* 예측 질문 */
    if (s.quiz && s.quiz.options && s.quiz.options.length) {
      h += '<section><h2>먼저 예측해 봐요</h2><p class="q">' + esc(s.quiz.q) + '</p>' +
        '<div class="opts" id="opts">' +
        s.quiz.options.map(function (o, i) {
          return '<button type="button" class="opt" data-i="' + i + '">' + esc(o) + '</button>';
        }).join('') +
        '</div>' +
        '<button type="button" class="link-btn" id="reveal">정답 열기</button>' +
        '<div class="explain" id="explain" hidden></div></section>';
    }

    /* 안전카드 */
    var sf = s.safety || {};
    h += '<section class="safety"><h2>안전카드</h2>';
    if (sf.pictograms && sf.pictograms.length) {
      h += '<div class="pictos">' + sf.pictograms.map(function (k) {
        var p = PICTO[k] || ['❔', k];
        return '<span class="picto"><span aria-hidden="true">' + p[0] + '</span>' + esc(p[1]) + '</span>';
      }).join('') + '</div>';
    }
    h += '<h3>이럴 때 조심해요</h3>' + ul(sf.careful) +
      '<h3>사고가 났을 때</h3>' + ul(sf.firstAid) +
      '<h3>보관</h3>' + ul(sf.storage);
    h += disclaimer() + '</section>';

    /* 관련 실험 */
    if (s.experiments && s.experiments.length) {
      h += '<section><h2>이 시약을 쓰는 실험</h2><ul class="exp">' + s.experiments.map(function (x) {
        return '<li><b>' + esc(x.title) + '</b>' + (x.desc ? '<p>' + esc(x.desc) + '</p>' : '') + '</li>';
      }).join('') + '</ul></section>';
    }

    /* 연결된 물질 */
    var rel = (s.related || []).filter(function (r) { return byId(r.id); });
    if (rel.length) {
      h += '<section><h2>함께 보면 좋아요</h2><ul class="links">' + rel.map(function (r) {
        var t = byId(r.id);
        return '<li><a href="?s=' + encodeURIComponent(r.id) + '">' + esc(t.name) + '</a>' +
          (r.note ? ' — ' + esc(r.note) : '') + '</li>';
      }).join('') + '</ul></section>';
    }

    /* 출처 */
    if (s.sources && s.sources.length) {
      h += '<section class="src"><h2>출처</h2>' + ul(s.sources) + '</section>';
    }

    h += '<button type="button" class="done-btn" id="done"></button>';
    app.innerHTML = h;

    /* --- 동작 연결 --- */
    var opts = document.getElementById('opts');
    var explain = document.getElementById('explain');
    if (opts) {
      opts.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.opt') : null;
        if (!b) return;
        var ok = Number(b.getAttribute('data-i')) === s.quiz.answer;
        var all = opts.querySelectorAll('.opt');
        for (var i = 0; i < all.length; i++) all[i].classList.remove('right', 'wrong');
        b.classList.add(ok ? 'right' : 'wrong');
        explain.hidden = false;
        explain.innerHTML = '<b>' + (ok ? '맞아요!' : '아쉬워요. 다른 보기도 눌러 봐요.') + '</b>' +
          (ok ? '<p>' + esc(s.quiz.explain || '') + '</p>' : '');
      });
      document.getElementById('reveal').addEventListener('click', function () {
        var all = opts.querySelectorAll('.opt');
        for (var i = 0; i < all.length; i++) {
          all[i].classList.remove('right', 'wrong');
          if (i === s.quiz.answer) all[i].classList.add('right');
        }
        explain.hidden = false;
        explain.innerHTML = '<b>정답: ' + esc(s.quiz.options[s.quiz.answer]) + '</b><p>' + esc(s.quiz.explain || '') + '</p>';
      });
    }

    var doneBtn = document.getElementById('done');
    function paintDone() {
      var on = !!getDone()[s.id];
      doneBtn.textContent = on ? '✓ 읽었어요 (다시 누르면 취소)' : '다 읽었어요';
      doneBtn.className = 'done-btn' + (on ? ' on' : '');
    }
    doneBtn.addEventListener('click', function () {
      setDone(s.id, !getDone()[s.id]);
      paintDone();
    });
    paintDone();

    if (s.cid) init3D(s.cid);
  }

  /* ---------- 시작 ---------- */
  var id = null;
  try { id = new URLSearchParams(window.location.search).get('s'); } catch (e) { id = null; }
  if (!id) {
    renderIndex();
  } else {
    var found = byId(id);
    if (found) renderSubstance(found); else renderNotFound(id);
  }
})();
