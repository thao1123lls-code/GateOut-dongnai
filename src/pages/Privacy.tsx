import {Link} from 'react-router-dom';
import {useApp} from '../context/AppContext';
import type {Lang} from '../lib/i18n';

type PolicyCopy={title:string;intro:string;updated:string;sections:{title:string;body:string}[];contact:string;back:string};

const POLICY:Record<Lang,PolicyCopy>={
 vi:{
  title:'Chính sách quyền riêng tư & Xóa dữ liệu người dùng',
  intro:'Chính sách này mô tả dữ liệu GateOut Đồng Nai xử lý để cung cấp tài khoản và dịch vụ.',
  updated:'Cập nhật ngày 31 tháng 12 năm 2026',
  sections:[
   {title:'Dữ liệu được xử lý',body:'Khi đăng ký, bạn cung cấp họ tên, email và mật khẩu. Hồ sơ lưu email, họ tên và vai trò. Khi đặt hàng, thông tin đơn và sản phẩm cần thiết được lưu để xử lý việc nhận hàng. Tùy chọn lộ trình được lưu trong trình duyệt.'},
   {title:'Mục đích sử dụng',body:'Dữ liệu được dùng để xác thực tài khoản, áp dụng phân quyền, cung cấp lộ trình và xử lý đơn hàng. Chúng tôi không bán dữ liệu cá nhân.'},
   {title:'Lưu trữ và chia sẻ',body:'Dữ liệu tài khoản và đơn hàng được xử lý trên Supabase. Thông tin cần thiết của đơn hàng có thể được chia sẻ với hộ dân hoặc hợp tác xã liên quan để chuẩn bị và bàn giao sản phẩm.'},
   {title:'Thời hạn lưu trữ',body:'Dữ liệu được giữ trong thời gian tài khoản còn hoạt động hoặc cần thiết để cung cấp dịch vụ. Một số thông tin đơn hàng có thể được giữ lại khi pháp luật yêu cầu.'},
   {title:'Yêu cầu xóa dữ liệu',body:'Bạn có thể gửi yêu cầu xóa tài khoản và dữ liệu cá nhân bằng email liên hệ bên dưới. Hãy gửi từ địa chỉ email gắn với tài khoản để chúng tôi xác minh yêu cầu.'}
  ],
  contact:'Liên hệ về quyền riêng tư và xóa dữ liệu:',
  back:'Về trang chủ'
 },
 en:{
  title:'Privacy policy and user data deletion',
  intro:'This policy describes the data GateOut Đồng Nai processes to provide accounts and services.',
  updated:'Updated December 31, 2026',
  sections:[
   {title:'Data processed',body:'When registering, you provide your name, email, and password. Your profile stores your email, name, and role. When you place an order, the order and product details needed for pickup are stored. Route preferences are stored in your browser.'},
   {title:'How data is used',body:'We use data to authenticate accounts, apply access permissions, provide itineraries, and process orders. We do not sell personal data.'},
   {title:'Storage and sharing',body:'Account and order data are processed by Supabase. Necessary order details may be shared with the relevant local merchant or cooperative to prepare and hand over products.'},
   {title:'Data retention',body:'We retain data while an account is active or as needed to provide the service. Some order information may be retained where required by law.'},
   {title:'Request data deletion',body:'You can request deletion of your account and personal data by emailing the contact below. Send the request from the email address associated with your account so we can verify it.'}
  ],
  contact:'Privacy and data deletion contact:',
  back:'Return home'
 },
 kr:{
  title:'개인정보 처리방침 및 사용자 데이터 삭제',
  intro:'이 정책은 계정과 서비스를 제공하기 위해 GateOut Đồng Nai가 처리하는 데이터를 설명합니다.',
  updated:'최종 업데이트: 2026년 12월 31일',
  sections:[
   {title:'처리하는 데이터',body:'가입 시 이름, 이메일 및 비밀번호를 입력합니다. 프로필에는 이메일, 이름 및 역할이 저장됩니다. 주문 시 상품 수령 처리에 필요한 주문과 상품 정보가 저장됩니다. 경로 설정은 브라우저에 저장됩니다.'},
   {title:'데이터 이용',body:'데이터는 계정 인증, 권한 적용, 경로 제공 및 주문 처리에 사용됩니다. 개인정보를 판매하지 않습니다.'},
   {title:'저장 및 공유',body:'계정 및 주문 데이터는 Supabase에서 처리됩니다. 상품 준비와 전달을 위해 필요한 주문 정보가 해당 지역 판매자 또는 협동조합과 공유될 수 있습니다.'},
   {title:'보관 기간',body:'계정이 활성 상태이거나 서비스를 제공하는 데 필요한 동안 데이터를 보관합니다. 법률상 필요한 일부 주문 정보는 더 오래 보관될 수 있습니다.'},
   {title:'데이터 삭제 요청',body:'아래 연락처로 이메일을 보내 계정과 개인정보 삭제를 요청할 수 있습니다. 요청 확인을 위해 계정에 연결된 이메일 주소를 사용해 주세요.'}
  ],
  contact:'개인정보 및 데이터 삭제 문의:',
  back:'홈으로'
 }
};

export default function Privacy(){
 const {lang}=useApp();
 const content=POLICY[lang==='vi'||lang==='kr'?lang:'en'];
 return <article className="mx-auto w-full max-w-3xl space-y-6">
  <header className="space-y-3">
   <p className="section-kicker">GateOut Đồng Nai</p>
   <h1 className="page-title">{content.title}</h1>
   <p className="text-[#5B6470]">{content.intro}</p>
  </header>
  <div className="card space-y-6">
   <p className="text-xs text-[#5B6470]">{content.updated}</p>
   {content.sections.map(section=><section key={section.title} className="space-y-2">
    <h2 className="text-lg font-semibold text-[#0F263D]">{section.title}</h2>
    <p className="text-sm leading-6 text-[#5B6470]">{section.body}</p>
   </section>)}
   <p className="text-sm text-[#5B6470]">{content.contact} <a className="underline text-[#0F263D]" href="mailto:admin.lt@dongnai-air.vn">admin.lt@dongnai-air.vn</a></p>
  </div>
  <Link className="text-sm underline" to="/">{content.back}</Link>
 </article>;
}
