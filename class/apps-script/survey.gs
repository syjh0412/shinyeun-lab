/**
 * 1년 과학 수업 돌아보기 · 응답 저장
 * 1) 구글 시트를 새로 만들고 [확장 프로그램 > Apps Script]에 이 코드를 붙여 넣습니다.
 * 2) 함수 setup 을 한 번 실행합니다(권한 허용).
 * 3) [배포 > 새 배포 > 웹 앱] 실행: 나, 액세스: 모든 사용자
 * 4) 나온 /exec 주소를 class/survey.html 의 var API="" 에 넣습니다.
 * 응답은 '응답' 시트에, 영역별 평균은 '요약' 시트에 보입니다. 웹에서는 응답을 읽을 수 없습니다.
 */
var KEYS = ["E1", "E2", "E3", "E4", "E5", "C1", "C2", "C3", "C4", "C5", "H1", "H2", "H3", "H4", "H5", "O1", "O2", "O3", "O4", "O5", "S", "T", "A", "R", "U1", "U2", "U3", "U4", "U5", "U6", "U7", "K1", "K2", "K3", "K0", "BEST", "BESTWHY", "V1", "V2", "V3", "V4", "V5", "V6", "GOOD", "CHANGE", "TO"];
var HEADS = ["시각", "번호표(중복 확인)", "반", "학번", "이름", "E1 과학 현상을 보며 궁금한 점이나 탐구할 문제를 떠올릴 수 있다.", "E2 궁금한 문제를 해결하기 위해 필요한 자료를 찾아 활용할 수 있다.", "E3 탐구 과정에서 얻은 자료를 분석하여 의미를 찾을 수 있다.", "E4 탐구 결과를 바탕으로 이유를 설명할 수 있다.", "E5 새로운 현상을 접하면 스스로 질문을 만들어 보려고 한다.", "C1 과학 시간에 배운 내용을 일상생활과 연결하여 생각할 수 있다.", "C2 주변 현상을 과학적으로 이해하려고 노력한다.", "C3 새로운 상황에서도 배운 과학 개념을 활용할 수 있다.", "C4 기후위기나 에너지 같은 사회 문제를 과학적으로 생각해 볼 수 있다.", "C5 과학이 삶과 사회를 변화시키는 데 어떤 역할을 하는지 생각해 본다.", "H1 어떤 사실을 설명할 때 근거를 함께 생각한다.", "H2 친구의 의견을 들으며 내 생각을 다시 살펴볼 수 있다.", "H3 하나의 문제를 여러 가지 관점에서 생각해 보려고 한다.", "H4 새로운 근거가 있으면 내 생각을 수정할 수 있다.", "H5 탐구 결과를 되돌아보며 더 나은 방법이나 설명을 생각해 본다.", "O1 탐구 결과를 말이나 글로 설명할 수 있다.", "O2 그림, 표, 그래프 등을 활용하여 생각을 표현할 수 있다.", "O3 발표할 때 과학 개념과 근거를 활용하여 설명하려고 한다.", "O4 다른 사람의 질문에 근거를 들어 자신의 생각을 설명할 수 있다.", "O5 친구들과 탐구 결과를 공유하고 의견을 나누며 함께 발전시킬 수 있다.", "S 질문에서 시작하기", "T 자료를 수집하고 분석하기", "A 과학적으로 설명하기", "R 돌아보고 고쳐 쓰기", "U1 과학과 인류의 지속가능한 삶", "U2 생물의 구성과 다양성", "U3 열", "U4 물질의 상태 변화", "U5 힘의 작용", "U6 기체의 성질", "U7 태양계", "K1 힘의 작용", "K2 기체의 성질", "K3 태양계", "K0 아직 헷갈리거나 더 알고 싶은 것", "도움이 된 활동", "그중 하나가 도움이 된 까닭", "V1 설명과 활동 안내를 이해하기 쉬웠다.", "V2 내가 직접 해 보고 생각할 기회가 많았다.", "V3 모르는 것을 편하게 질문할 수 있었다.", "V4 피드백이 무엇을 고치면 좋을지 알려 주었다.", "V5 수행평가를 하면서 더 배우게 되었다.", "V6 3월보다 과학이 더 좋아졌다.", "가장 기억에 남는 수업 장면", "바꾸면 좋겠는 점", "TO 선생님께 하고 싶은 말"];

function setup() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName('응답') || ss.insertSheet('응답');
  sh.getRange(1, 1, 1, HEADS.length).setValues([HEADS]);
  sh.setFrozenRows(1);
  var sum = ss.getSheetByName('요약') || ss.insertSheet('요약');
  sum.clear();
  var rows = [['영역', '평균(5점)', '3월 사전']];
  [['E 탐구', 'E', 5, 2.79], ['C 전이', 'C', 5, 2.30], ['H 사고 정교화', 'H', 5, 2.88], ['O 표현', 'O', 5, 2.82]].forEach(function (g) {
    rows.push([g[0], avg(g[1] + '1', g[1] + g[2]), g[3]]);
  });
  rows.push(['E.C.H.O. 전체', avg('E1', 'O5'), 2.70]);
  ['S', 'T', 'A', 'R'].forEach(function (k) { rows.push(['루틴 ' + k, avg(k, k), '']); });
  for (var i = 1; i <= 7; i++) rows.push([HEADS[KEYS.indexOf('U' + i) + 5], avg('U' + i, 'U' + i), '']);
  for (var j = 1; j <= 6; j++) rows.push([HEADS[KEYS.indexOf('V' + j) + 5], avg('V' + j, 'V' + j), '']);
  sum.getRange(1, 1, rows.length, 3).setValues(rows);
  sum.getRange(2, 2, rows.length - 1, 1).setNumberFormat('0.00');
  sum.setColumnWidth(1, 360);
}

function avg(from, to) {
  var a = col(KEYS.indexOf(from) + 6), b = col(KEYS.indexOf(to) + 6);
  return "=IFERROR(AVERAGE('응답'!" + a + '2:' + b + '),"")';
}

function col(n) {
  var s = '';
  while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - 1 - m) / 26; }
  return s;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var q = JSON.parse(e.postData.contents), a = q.a || {}, rid = String(q.rid || '').slice(0, 40);
    if (!rid || !a.CLS || !a.SID || !a.NAME) return out({ ok: false });
    var sh = SpreadsheetApp.getActive().getSheetByName('응답');
    var last = sh.getLastRow();
    if (last > 1) {
      var ids = sh.getRange(2, 2, last - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) if (ids[i][0] === rid) return out({ ok: true });
    }
    var row = [new Date(), safe(rid), safe(a.CLS), safe(a.SID), safe(a.NAME)].concat(KEYS.map(function (k) { return safe(a[k]); }));
    sh.appendRow(row);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

/* 수식으로 읽히지 않게 막고, 길이를 자릅니다. */
function safe(v) {
  if (typeof v === 'number') return v;
  var s = String(v === undefined || v === null ? '' : v).slice(0, 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
