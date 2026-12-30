import type {L} from '../data/mockData';
export type Lang='vi'|'en'|'kr';
export const tx=(l:Lang,v:L)=>v[l==='vi'?0:l==='en'?1:2];
export const T={
home:['Chuyến bay','Flight','항공편'],explore:['Lộ trình','Itinerary','일정'],market:['Đặc sản','Market','특산품'],merchant:['Hộ dân','Merchants','판매자'],
admin:['Quản trị','Admin','관리'],
pick:['Chọn chuyến quá cảnh','Choose your transit flight','환승 항공편 선택'],scan:['Quét QR thẻ lên tàu','Scan boarding pass','탑승권 스캔'],
prefs:['Sở thích','Interests','관심사'],culture:['Văn hóa','Culture','문화'],eco:['Sinh thái','Nature','생태'],food:['Ẩm thực','Food','음식'],craft:['Làng nghề','Crafts','공예'],
go:['Xem lộ trình','See itinerary','일정 보기'],jam:['Kẹt xe cao tốc','Highway jam','고속도로 정체'],
spare:['Thời gian dự phòng còn lại','Remaining safety buffer','남은 안전 여유 시간'],min:['phút','min','분'],
ok:['Vẫn đảm bảo dư ≥ 40 phút trước giờ đóng quầy','At least 40 min spare before counter closes','수속 마감 전 40분 이상 확보'],
no:['Không đủ an toàn: hãy ở lại sân bay','Not safe: stay at the airport','안전하지 않음: 공항에 머무르세요'],
stay:['Không có điểm dừng phù hợp. Hãy nghỉ tại sân bay.','No stop fits. Stay at the airport.','가능한 방문지가 없습니다. 공항에 머무르세요.'],
cut:['Đã bỏ','Removed','제외됨'],why:['cần','needs','필요'],cap:['giới hạn','limit','한도'],
visa:['Rời sân bay cần đủ điều kiện nhập cảnh (visa).','Leaving the airport requires entry eligibility (visa).','공항 밖으로 나가려면 입국 자격(비자)이 필요합니다.'],
formula:['Cơ sở khoa học & Công thức','Method & formula','계산 근거와 공식'],
rule:['Rule-based Safety Engine: tính bằng công thức, không dùng AI sinh văn bản','Rule-based Safety Engine: pure math, no generative AI','규칙 기반 안전 엔진: 생성형 AI 미사용'],
ai:['Gợi ý cá nhân hóa (AI Personalization)','AI Personalization','AI 맞춤 추천'],
cart:['Giỏ hàng','Cart','장바구니'],add:['Thêm','Add','담기'],trace:['QR truy xuất','Trace QR','이력 QR'],locker:['Tủ nhận hàng','Pick-up locker','픽업 보관함'],order:['Đặt hàng','Place order','주문하기'],done:['Đã đặt hàng','Order placed','주문 완료'],
orders:['Tổng đơn hôm nay','Orders today','오늘 주문'],revenue:['Doanh thu ước tính','Estimated revenue','예상 매출'],riders:['Lượt khách xe điện','EV riders','전기차 이용객'],saved:['kg CO₂ tiết kiệm','kg CO₂ saved','CO₂ 절감 kg'],
newOrder:['Có đơn hàng mới!','New order!','새 주문!'],byCoop:['Doanh thu theo cộng đồng','Revenue by community','공동체별 매출'],hours:['Khách theo khung giờ','Visitors by hour','시간대별 방문객'],
s0:['Chờ đóng gói','To pack','포장 대기'],s1:['Đã đưa vào Locker','In locker','보관함 입고'],s2:['Khách đã nhận','Collected','수령 완료'],
reset:['Reset dữ liệu','Reset data','초기화'],wallet:['Ví AeroGreen','AeroGreen wallet','AeroGreen 지갑'],redeem:['Đổi voucher cà phê sân bay (100 điểm)','Redeem airport coffee voucher (100 pts)','공항 커피 바우처 교환 (100점)'],close:['Đóng','Close','닫기'],
origin:['Khởi hành','Departure','출발지'],flyHours:['giờ bay','flight hours','비행시간'],chrono:['Trạng thái đồng hồ sinh học','Circadian status','신체 리듬 상태'],
country:['Quốc gia điểm đến tiếp theo','Next destination country','다음 목적지 국가'],customsCard:['Xuất thẻ khai báo (Customs Card)','Export declaration card (Customs Card)','성분 신고 카드 발급 (Customs Card)'],
printCustomsCard:['In thẻ khai báo','Print declaration card','신고 카드 인쇄'],
downloadCustomsCard:['Tải thẻ khai báo','Download declaration card','신고 카드 다운로드'],
customsNote:['Hướng dẫn tổng quát mang tính minh hoạ, không thay thế quy định hải quan/kiểm dịch chính thức của nước đến.','General illustrative guidance — does not replace the destination country\u2019s official customs/biosecurity rules.','일반적인 예시 안내이며 목적지 국가의 공식 세관·검역 규정을 대체하지 않습니다.'],
voiceBtn:['Giao tiếp song ngữ với Hộ dân','Bilingual chat with locals','주민과 양방향 대화'],voiceTitle:['Cầu nối song ngữ','Voice Bridge','음성 통역 브리지'],
micOff:['Trình duyệt không hỗ trợ micro — hãy bấm câu mẫu bên dưới.','Microphone not supported — tap a sample phrase below.','마이크를 지원하지 않습니다 — 아래 예문을 탭하세요.'],
visitorSide:['Khách quốc tế','International visitor','외국인 방문객'],localSide:['Hộ dân địa phương','Local resident','현지 주민'],listen:['🎙️ Nói','🎙️ Speak','🎙️ 말하기'],
tabOrders:['Đơn hàng','Orders','주문'],tabSpillover:['Mô phỏng lan tỏa kinh tế','Spillover simulator','경제 파급 시뮬레이터'],
retention:['Tỷ lệ giữ chân khách quá cảnh','Transit retention rate','환승객 유치 비율'],spend:['Chi tiêu trung bình/khách (USD)','Avg. spend per customer (USD)','고객당 평균 지출 (USD)'],
customers:['Khách tham gia trải nghiệm/ngày','Customers engaged per day','일일 참여 고객 수'],households:['Hộ dân/nghệ nhân hưởng lợi','Households/artisans benefiting','수혜 가구·장인 수'],
spilloverByCluster:['Phân bổ doanh thu theo cụm cộng đồng','Revenue allocation by community cluster','공동체 클러스터별 매출 분배'],
spilloverFormula:['Công thức ước tính: Doanh thu = Khách quá cảnh (mô phỏng 5.000/ngày) × Tỷ lệ giữ chân × Chi tiêu TB; Hộ dân hưởng lợi ≈ Doanh thu ÷ 45 USD; CO₂ tiết kiệm = Khách × 150g/khách.','Estimated formula: Revenue = simulated 5,000 daily transit passengers × retention rate × avg. spend; Households benefiting ≈ revenue ÷ US$45; CO₂ saved = customers × 150 g each.','추정 공식: 매출 = 시뮬레이션 일일 환승객 5,000명 × 유치 비율 × 평균 지출; 수혜 가구 ≈ 매출 ÷ 45달러; CO₂ 절감량 = 고객 수 × 150g.']
} satisfies Record<string,L>;
export type Key=keyof typeof T;
export const AUTH_T:Record<string,L>={
 login:['Đăng nhập Hộ dân/Quản trị','Merchant/Admin login','판매자/관리자 로그인'],
 email:['Email','Email','이메일'],password:['Mật khẩu','Password','비밀번호'],
 signin:['Đăng nhập','Sign in','로그인'],signup:['Đăng ký tài khoản mới','Create account','계정 만들기'],
 noAccess:['Tài khoản của bạn chưa có quyền Hộ dân/Quản trị. Liên hệ quản trị viên để được cấp quyền.','Your account has no merchant/admin role yet. Ask an admin to grant access.','아직 판매자/관리자 권한이 없습니다. 관리자에게 권한을 요청하세요.'],
 signout:['Đăng xuất','Sign out','로그아웃'],
 roleNote:['Tài khoản đầu tiên đăng ký trên hệ thống sẽ tự động là Quản trị viên (admin).','The very first account to sign up becomes Admin automatically.','처음 가입하는 계정은 자동으로 관리자가 됩니다.'],
 merchantLoginHint:['Đăng nhập tài khoản Hộ dân/Quản trị','Sign in with your merchant/admin account','판매자/관리자 계정으로 로그인'],
 createAccountHint:['Tạo tài khoản Hộ dân/Quản trị','Create a merchant/admin account','판매자/관리자 계정 만들기'],
 badPassword:['Sai mật khẩu','Wrong password','잘못된 비밀번호'],triesLeft:['lần thử còn lại','tries left','회 남음'],tryLater:['Thử lại sau hoặc đặt lại mật khẩu','Try again later or reset your password','나중에 다시 시도하거나 비밀번호를 재설정하세요'],
 caps:['Caps Lock đang bật','Caps Lock is on','Caps Lock 켜짐'],showPassword:['Hiện mật khẩu','Show password','비밀번호 표시'],hidePassword:['Ẩn mật khẩu','Hide password','비밀번호 숨기기'],
 forgot:['Quên mật khẩu?','Forgot password?','비밀번호를 잊으셨나요?'],forgotHint:['Liên hệ quản trị viên để đặt lại mật khẩu.','Contact an admin to reset your password.','비밀번호 재설정을 위해 관리자에게 문의하세요.'],
 welcomeIn:['Chào mừng trở lại','Welcome back','다시 오신 것을 환영합니다'],accountCreated:['Tài khoản đã tạo','Account created','계정이 생성되었습니다'],useAnother:['Dùng tài khoản khác','Use another account','다른 계정 사용'],
 firstOrSignin:['Chưa có tài khoản? Đăng ký bên dưới.','No account yet? Sign up below.','계정이 없나요? 아래에서 가입하세요.'],
 you:['Đang đăng nhập','Signed in as','로그인 계정'],role:['Vai trò','Role','역할']
};
