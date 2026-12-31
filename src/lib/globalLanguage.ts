import type {AppLang} from './i18n';

type Phrase=[vi:string,en:string,kr:string];
const PHRASES:Phrase[]=[
 ['Từ','From','출발지'],['Đến','To','도착지'],['Ngày','Date','날짜'],['Hành khách','Passengers','승객'],
 ['Hạng','Cabin','좌석'],['Khứ hồi','Round trip','왕복'],['Một chiều','One way','편도'],['Có','Yes','예'],['Không','No','아니요'],
 ['Tìm chuyến','Search flights','항공편 검색'],['Tìm / xem vé','Search / view ticket','항공편 검색 / 티켓 보기'],
 ['Chi tiết vé','Ticket details','티켓 상세'],['Xem lộ trình','View itinerary','일정 보기'],['Chọn chuyến bay','Choose a flight','항공편 선택'],
 ['Chọn chuyến bay để bản đồ nhớ điểm xuất phát và tự theo lộ trình.','Choose a flight so the map remembers your origin and follows the route.','출발지를 기억하고 경로를 따라갈 항공편을 선택하세요.'],
 ['Chuyến','Flight','항공편'],['Tìm chuyến','Find flight','항공편 찾기'],['Hành khách:','Passengers:','승객:'],['Hạng:','Cabin:','좌석:'],['Khứ hồi:','Round trip:','왕복:'],
 ['Ngày:','Date:','날짜:'],['Chi tiết vé','Ticket details','티켓 상세'],['Xem lộ trình','View itinerary','일정 보기'],
 ['Cá nhân hóa','Personalization','맞춤 추천'],['Sở thích','Interests','관심사'],['Chọn chuyến bay','Choose a flight','항공편 선택'],
 ['Lộ trình thông minh','Smart itinerary','스마트 일정'],['Hành trình quá cảnh Đồng Nai','Dong Nai transit journey','동나이 환승 여행'],
 ['Theo dõi bay, xe và từng điểm dừng trên bản đồ vệ tinh.','Track flights, vehicles and every stop on the satellite map.','위성 지도에서 항공편, 차량 및 각 방문지를 확인하세요.'],
 ['Chuyến','Flight','항공편'],['Ngày','Date','날짜'],['Hành khách','Passengers','승객'],['Hạng','Cabin','좌석'],
 ['Khứ hồi','Round trip','왕복'],['Tìm / xem vé','Search / view ticket','항공편 검색 / 티켓 보기'],
 ['Chi tiết vé','Ticket details','티켓 상세'],['Khứ hồi','Round trip','왕복'],['Một chiều','One way','편도'],
 ['Biological hour ≈','Biological hour ≈','생체 시각 ≈'],['Local hour ≈','Local hour ≈','현지 시각 ≈'],['Dữ liệu mô phỏng','Demo data','데모 데이터'],
 ['Đặc sản Đồng Nai','Dong Nai specialties','동나이 특산품'],['Mua đặc sản OCOP trước giờ bay','Shop OCOP specialties before your flight','비행 전 OCOP 특산품 쇼핑'],
 ['Thêm sản phẩm, nhận tủ Locker và truy xuất nguồn gốc bằng QR.','Add products, collect from a Locker and trace origin with QR.','상품을 담고 보관함에서 수령하며 QR로 원산지를 추적하세요.'],
 ['Dữ liệu mô phỏng: quy tắc hải quan và hành lý mang tính minh hoạ, không thay thế quy định chính thức.','Demo data: customs and baggage rules are illustrative and do not replace official regulations.','데모 데이터: 세관·수하물 규칙은 예시이며 공식 규정을 대체하지 않습니다.'],
 ['Chưa có ảnh','No image','이미지 없음'],['Liên hệ','Contact','문의'],['Chi tiết','Details','상세'],['Demo','Demo','데모'],
 ['Truy xuất sản phẩm','Product trace','상품 이력'],['Quét để mở trang truy xuất sản phẩm','Scan to open the product trace page','스캔하여 상품 이력 페이지 열기'],
 ['Hợp tác xã','Cooperative','협동조합'],['Ngày đóng gói','Packing date','포장일'],['Mã','Code','코드'],
 ['Không tìm thấy sản phẩm','Product not found','상품을 찾을 수 없습니다'],['Về trang Đặc sản','Back to specialties','특산품 페이지로'],
 ['Về Đặc sản','Back to specialties','특산품으로'],['Truy xuất nguồn gốc','Origin trace','원산지 이력'],
 ['Thông tin sản phẩm được mở từ mã QR GateOut.','Product information opened from a GateOut QR code.','GateOut QR 코드로 열린 상품 정보입니다.'],
 ['Hợp tác xã / hộ dân','Cooperative / local household','협동조합 / 지역 가구'],['Chứng nhận','Certification','인증'],['Mã truy xuất','Trace code','이력 코드'],
 ['Xem thêm đặc sản','View more specialties','더 많은 특산품 보기'],['Chưa có ảnh','No image','이미지 없음'],
 ['Ban Điều hành','Operations Board','운영 위원회'],['Trung tâm điều phối Đô thị Sân bay','Airport Urban Coordination Center','공항 도시 조정 센터'],
 ['Điều phối mô phỏng, duyệt OCOP và theo dõi lan tỏa kinh tế.','Simulated coordination, OCOP approval and economic spillover monitoring.','시뮬레이션 조정, OCOP 승인 및 경제 파급 효과 모니터링.'],
 ['Dữ liệu mô phỏng · Chỉ dành cho vai trò Quản trị Đô thị','Demo data · Urban Admin role only','데모 데이터 · 도시 관리자 역할 전용'],
 ['Đơn realtime Supabase','Realtime Supabase orders','Supabase 실시간 주문'],['Mô phỏng lan tỏa kinh tế','Economic spillover simulation','경제 파급 시뮬레이션'],
 ['Tỷ lệ giữ chân','Retention rate','유치 비율'],['Chi tiêu trung bình','Average spending','평균 지출'],['Giá trị hiện hành:','Current value:','현재 값:'],
 ['Điều phối hệ số kẹt xe α toàn tuyến','Full-route traffic factor coordination α','전체 노선 교통계수 조정 α'],
 ['Cập nhật trực tiếp hệ số giao thông cho lộ trình an toàn. Đây là điều phối mô phỏng.','Updates traffic factors directly for safe itineraries. This is simulated coordination.','안전 일정에 교통계수를 직접 적용합니다. 이는 시뮬레이션 조정입니다.'],
 ['Reset dữ liệu demo','Reset demo data','데모 데이터 초기화'],['Duyệt sản phẩm OCOP chuẩn Air-Ready','Approve OCOP Air-Ready products','OCOP Air-Ready 상품 승인'],
 ['Sản phẩm','Product','상품'],['Cộng đồng','Community','공동체'],['Trạng thái','Status','상태'],['Phê duyệt','Approval','승인'],
 ['Chuẩn Air-Ready','Air-Ready compliant','Air-Ready 적합'],['Chờ duyệt','Pending approval','승인 대기'],['Thu hồi','Revoke','철회'],['Duyệt','Approve','승인'],
 ['Bình thường','Normal','보통'],['Đông nhẹ','Light congestion','약간 혼잡'],['Kẹt xe','Traffic jam','교통 정체'],
 ['Hỗ trợ','Support','지원'],['Hướng dẫn lộ trình','Itinerary guide','일정 안내'],['Tra cứu hồ sơ','Search records','기록 조회'],
 ['Câu hỏi thường gặp','FAQ','자주 묻는 질문'],['Văn phòng quản lý','Management office','관리 사무소'],
 ['Minh bạch Công nghệ & AI','Technology & AI transparency','기술 및 AI 투명성'],['Ma trận RBAC','RBAC matrix','RBAC 매트릭스'],['Điều khoản','Terms','약관'],
 ['Minh bạch Công nghệ & Phạm vi AI','Technology transparency & AI scope','기술 투명성 및 AI 범위'],
 ['Ma trận Phân quyền & Kiến trúc Bảo mật','Permission matrix & security architecture','권한 매트릭스 및 보안 아키텍처'],
 ['Vai trò','Role','역할'],['Quyền','Permission','권한'],['Quyền được kiểm tra bằng hồ sơ và chính sách RLS trên Supabase.','Permissions are checked by profile and Supabase RLS policies.','권한은 프로필 및 Supabase RLS 정책으로 확인됩니다.'],
 ['Dữ liệu mô phỏng · Dịch mẫu cục bộ','Demo data · Local sample translation','데모 데이터 · 로컬 샘플 번역'],
 ['Đang kiểm tra phiên đăng nhập…','Checking login session…','로그인 세션 확인 중…'],
 ['Vai trò','Role','역할'],['không được phép truy cập khu vực này.','is not allowed to access this area.','이 영역에 접근할 권한이 없습니다.'],
 ['Không thể đăng xuất.','Could not sign out.','로그아웃할 수 없습니다.'],['Không thể tải đơn hàng.','Could not load orders.','주문을 불러올 수 없습니다.'],
 ['Không thể cập nhật trạng thái đơn hàng.','Could not update order status.','주문 상태를 업데이트할 수 없습니다.'],
 ['Dữ liệu mô phỏng · Phạm vi quản lý của tài khoản Hộ dân / HTX','Demo data · Merchant / cooperative management scope','데모 데이터 · 판매자 / 협동조합 관리 범위'],
 ['Đặc sản OCOP','OCOP specialties','OCOP 특산품'],['Mứt & trà bưởi','Pomelo candy & tea','포멜로 정과 및 차'],['Gốm & thủ công','Pottery & crafts','도자기 및 공예'],['Hạt điều Đồng Nai','Dong Nai cashews','동나이 캐슈넛'],
 ['GateOut Đồng Nai — lộ trình quá cảnh xanh, đặc sản OCOP và truy xuất nguồn gốc.','GateOut Dong Nai — green transit itineraries, OCOP specialties and origin traceability.','GateOut 동나이 — 친환경 환승 일정, OCOP 특산품 및 원산지 추적.'],
 ['Hotline:','Hotline:','고객센터:'],['Văn phòng quản lý','Management office','관리 사무소'],
 ['Tự lập trình:','Custom-built:','직접 개발:'],['Dữ liệu mô phỏng:','Demo data:','데모 데이터:'],['AI:','AI:','AI:'],['Bảo mật:','Security:','보안:'],
 ['Tự lập trình: routingEngine, circadianEngine, customsRules và rbac chạy hoàn toàn trên trình duyệt bằng quy tắc có thể giải thích.','Custom-built: routingEngine, circadianEngine, customsRules and rbac run entirely in the browser using explainable rules.','직접 개발: routingEngine, circadianEngine, customsRules 및 rbac은 설명 가능한 규칙으로 브라우저에서 완전히 실행됩니다.'],
 ['Dữ liệu mô phỏng: chuyến bay, khách quá cảnh, doanh thu, CO₂, trạng thái đơn hàng và sản phẩm OCOP dùng để minh hoạ sân khấu.','Demo data: flights, transit passengers, revenue, CO₂, order status and OCOP products illustrate the stage scenario.','데모 데이터: 항공편, 환승객, 매출, CO₂, 주문 상태 및 OCOP 상품은 무대 시나리오를 설명합니다.'],
 ['AI: chỉ hỗ trợ gợi ý cá nhân hóa; AI không quyết định an toàn chuyến bay. Khi thiếu API hoặc mạng, hệ thống dùng fallback cục bộ.','AI only supports personalized suggestions; AI does not decide flight safety. When API or network is unavailable, the system uses a local fallback.','AI는 맞춤 추천만 지원하며 비행 안전을 결정하지 않습니다. API 또는 네트워크가 없으면 로컬 fallback을 사용합니다.'],
 ['Bảo mật: RBAC demo điều khiển giao diện; triển khai production cần xác thực máy chủ và RLS trên cơ sở dữ liệu.','Security: demo RBAC controls the interface; production requires server authentication and database RLS.','보안: 데모 RBAC이 인터페이스를 제어하며 프로덕션에서는 서버 인증과 데이터베이스 RLS가 필요합니다.'],
 ['Quản trị Đô thị','Urban Admin','도시 관리자'],['Ban Điều hành Đô thị Sân bay Long Thành','Long Thanh Airport Urban Operations Board','롱탄 공항 도시 운영 위원회'],
 ['Hành khách','Passenger','승객'],['Hộ dân','Merchant','판매자'],['Quản trị viên','Administrator','관리자'],['Người dùng','User','사용자'],
 ['Không thể đồng bộ dữ liệu quản trị.','Could not synchronize admin data.','관리 데이터를 동기화할 수 없습니다.'],
 ['Không thể cập nhật hệ số giao thông.','Could not update traffic factor.','교통계수를 업데이트할 수 없습니다.'],
 ['Không thể cập nhật phê duyệt sản phẩm.','Could not update product approval.','상품 승인을 업데이트할 수 없습니다.'],
 ['Chưa cấu hình Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).','Supabase is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).','Supabase가 설정되지 않았습니다 (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).']
 ,['h · Local hour ≈ ','h · Local hour ≈ ','h · 현지 시각 ≈ '],['h (Dữ liệu mô phỏng)','h (Demo data)','h (데모 데이터)']
 ,['routingEngine, circadianEngine, customsRules và rbac chạy hoàn toàn trên trình duyệt bằng quy tắc có thể giải thích.','routingEngine, circadianEngine, customsRules and rbac run entirely in the browser using explainable rules.','routingEngine, circadianEngine, customsRules 및 rbac은 설명 가능한 규칙으로 브라우저에서 완전히 실행됩니다.']
 ,['chuyến bay, khách quá cảnh, doanh thu, CO₂, trạng thái đơn hàng và sản phẩm OCOP dùng để minh hoạ sân khấu.','flights, transit passengers, revenue, CO₂, order status and OCOP products illustrate the stage scenario.','항공편, 환승객, 매출, CO₂, 주문 상태 및 OCOP 상품은 무대 시나리오를 설명합니다.']
 ,['chỉ hỗ trợ gợi ý cá nhân hóa; AI không quyết định an toàn chuyến bay. Khi thiếu API hoặc mạng, hệ thống dùng fallback cục bộ.','only supports personalized suggestions; AI does not decide flight safety. When API or network is unavailable, the system uses a local fallback.','맞춤 추천만 지원하며 비행 안전을 결정하지 않습니다. API 또는 네트워크가 없으면 로컬 fallback을 사용합니다.']
 ,['RBAC demo điều khiển giao diện; triển khai production cần xác thực máy chủ và RLS trên cơ sở dữ liệu.','demo RBAC controls the interface; production requires server authentication and database RLS.','데모 RBAC이 인터페이스를 제어하며 프로덕션에서는 서버 인증과 데이터베이스 RLS가 필요합니다.']
 ,['Không thể tải hồ sơ tài khoản.','Could not load account profile.','계정 프로필을 불러올 수 없습니다.'],['Không thể khôi phục phiên đăng nhập.','Could not restore login session.','로그인 세션을 복원할 수 없습니다.']
 ,['Không thể tải cấu hình giao thông.','Could not load traffic configuration.','교통 설정을 불러올 수 없습니다.'],['Không thể đồng bộ đơn hàng.','Could not synchronize orders.','주문을 동기화할 수 없습니다.']
 ,['Không thể đặt đơn trên Supabase; đơn được lưu cục bộ.','Could not place the order on Supabase; the order was saved locally.','Supabase에 주문할 수 없어 주문이 로컬에 저장되었습니다.']
 ,['Chỉ Quản trị viên mới được reset dữ liệu cloud.','Only an Administrator may reset cloud data.','관리자만 클라우드 데이터를 초기화할 수 있습니다.']
 ,['Không thể reset dữ liệu Supabase.','Could not reset Supabase data.','Supabase 데이터를 초기화할 수 없습니다.']
 ,['Supabase chưa được cấu hình.','Supabase is not configured.','Supabase가 설정되지 않았습니다.'],['Bạn cần đăng nhập trước khi đặt hàng.','You must sign in before placing an order.','주문 전에 로그인해야 합니다.']
];

const INDEX=new Map<string,Phrase>();
for(const phrase of PHRASES)for(const value of phrase)INDEX.set(value,phrase);

export function syncLanguage(root:HTMLElement,lang:AppLang){
 const target=lang==='vi'?0:lang==='kr'?2:1;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const nodes:Text[]=[];let node;
 while(node=walker.nextNode())if(node.nodeValue?.trim())nodes.push(node as Text);
 for(const text of nodes){
  const raw=text.nodeValue??'',trim=raw.trim(),phrase=INDEX.get(trim);
  if(!phrase)continue;
  const leading=raw.slice(0,raw.indexOf(trim)),trailing=raw.slice(raw.indexOf(trim)+trim.length);
   const next=leading+phrase[target]+trailing;
   if(text.nodeValue!==next)text.nodeValue=next;
 }

 root.querySelectorAll<HTMLElement>('[title],[aria-label],[placeholder],[value]').forEach(el=>{
  for(const attr of ['title','aria-label','placeholder'] as const){
   const value=el.getAttribute(attr),phrase=value?INDEX.get(value.trim()):undefined;
   if(phrase&&el.getAttribute(attr)!==phrase[target])el.setAttribute(attr,phrase[target]);
  }
  if(el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement){
   const value=el.value.trim(),phrase=INDEX.get(value);
   if(phrase&&el.value!==phrase[target])el.value=phrase[target];
  }
 });
}

export function setTranslateCookie(lang:AppLang){
 const codes:Partial<Record<AppLang,string>>={zh:'zh-CN',ja:'ja',fr:'fr',es:'es'};
 const code=codes[lang];
 if(!code){document.cookie='googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/';return;}
 document.cookie=`googtrans=/en/${code}; path=/`;
}
