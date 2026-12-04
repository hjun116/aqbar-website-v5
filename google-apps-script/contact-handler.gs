/**
 * AQbar 문의 폼 → Google 스프레드시트 연동 + 이메일 알림
 *
 * 설정 방법:
 * 1. Google 스프레드시트를 새로 만듭니다.
 * 2. 첫 번째 시트 이름을 "문의"로 바꿉니다.
 * 3. 확장 프로그램 → Apps Script 를 열고 이 파일 내용을 붙여넣습니다.
 * 4. MY_EMAIL을 알림 받을 본인 이메일로 변경합니다.
 * 5. 배포 → 새 배포 → 유형: 웹 앱
 *    - 실행 계정: 나
 *    - 액세스 권한: 모든 사용자
 * 6. 배포 후 나온 웹 앱 URL을 contact-config.js 의 webAppUrl 에 넣습니다.
 * 7. 코드를 수정한 뒤에는 배포 → 배포 관리 → 연필 아이콘 → 새 버전으로
 *    다시 배포해야 실제로 반영됩니다.
 *
 * 변경 이력
 * - v5 홈페이지(2026-12): 연락처(tel)·문의 내용(message) 칸 추가 (G·H열)
 *   기존 A~F열 순서는 그대로라 예전 기록과 섞이지 않고, v4 홈페이지가 보내는 문의도 계속 받습니다.
 */

var SHEET_NAME = '문의';
var HEADERS = ['접수일시', '문의 유형', '담당자 이름', '회사 이메일', '회사명', '접속 환경', '연락처', '문의 내용'];
// 👇 알림을 받을 본인의 이메일 주소로 반드시 변경해 주세요!
var MY_EMAIL = 'stella@aqbar.ai,jay.jung@aqbar.ai';

function doPost(e) {
  try {
    var sheet = getOrCreateSheet_();
    var data = JSON.parse(e.postData.contents);
    // v4 홈페이지: 관심 항목(interests) 배열을 그대로 기록
    // (이전 홈페이지가 보내던 inquiryType 값도 계속 처리)
    var inquiryType = Array.isArray(data.interests)
      ? (data.interests.length ? data.interests.join(', ') : '선택 안 함')
      : (data.inquiryType === 'hiring' ? '채용 평가 문의' : '조직 진단 문의');
    var sourceEnv = data.source === 'mobile' ? '모바일' : '데스크톱';

    var tel = clean_(data.tel, 40);
    var memo = clean_(data.message, 2000);

    // 1. 스프레드시트에 데이터 기록 (G: 연락처, H: 문의 내용 — v4 홈페이지 문의는 빈칸)
    sheet.appendRow([
      new Date(),
      inquiryType,
      safeCell_(clean_(data.name, 100)),
      safeCell_(clean_(data.email, 200)),
      safeCell_(clean_(data.company, 200)),
      sourceEnv,
      tel ? "'" + tel : '',   // 연락처는 항상 글자로 저장 (010… 의 맨 앞 0 이 사라지지 않도록)
      safeCell_(memo)
    ]);

    // 2. 이메일 알림 발송
    var subject = "🚨 [새로운 홈페이지 문의 접수] " + (data.company || '회사명 미상') + " - " + inquiryType;

    var message = "홈페이지를 통해 새로운 문의가 접수되었습니다.\n\n" +
                  "📌 관심 항목: " + inquiryType + "\n" +
                  "🏢 회 사 명: " + (data.company || '미입력') + "\n" +
                  "👤 담 당 자: " + (data.name || '미입력') + "\n" +
                  "📧 이 메 일: " + (data.email || '미입력') + "\n" +
                  "📞 연 락 처: " + (tel || '미입력') + "\n" +
                  "💻 접속 환경: " + sourceEnv + "\n\n" +
                  "📝 문의 내용:\n" + (memo || '미입력') + "\n\n" +
                  "👇 아래 링크를 눌러 스프레드시트에서 전체 내용을 확인하세요.\n" +
                  SpreadsheetApp.getActiveSpreadsheet().getUrl();

    MailApp.sendEmail(MY_EMAIL, subject, message);

    return jsonResponse_({ status: 'success' });
  } catch (error) {
    return jsonResponse_({ status: 'error', message: String(error) });
  }
}

function doGet() {
  return jsonResponse_({ status: 'ok' });
}

function getOrCreateSheet_() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }

  // 기존 시트에 새 칸(연락처, 문의 내용) 제목이 비어 있으면 채움 (이미 있으면 그대로)
  var head = sheet.getRange(1, 1, 1, HEADERS.length);
  var current = head.getValues()[0];
  for (var i = 0; i < HEADERS.length; i++) {
    if (!current[i]) sheet.getRange(1, i + 1).setValue(HEADERS[i]);
  }

  return sheet;
}

// 앞뒤 공백 제거 + 너무 긴 입력 자르기
function clean_(value, maxLen) {
  var s = value == null ? '' : String(value).trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

// =, +, -, @ 로 시작하는 값은 스프레드시트가 수식·숫자로 바꾸지 않도록 글자 그대로 저장
// (예: 전화번호 +82 10... 의 + 가 사라지거나, 악의적인 수식이 실행되는 것 방지)
function safeCell_(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function testEmail() {
  MailApp.sendEmail(MY_EMAIL, '알림 테스트', '이메일 알림 테스트입니다.');
}
