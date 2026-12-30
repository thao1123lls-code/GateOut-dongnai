# AeroPulse Đồng Nai

**Hệ sinh thái AI kết nối Hành khách Quá cảnh với Du lịch Xanh và Sinh kế Cộng đồng Đô thị Sân bay Long Thành**

AeroPulse Đồng Nai là một MVP web app (định hướng PWA) giúp hành khách quá cảnh tại Cảng HKQT Long Thành tận dụng thời gian chờ để trải nghiệm du lịch sinh thái – văn hóa quanh Đồng Nai một cách **an toàn, có thể giải trình bằng công thức toán học**, đồng thời tạo đầu ra kinh tế trực tiếp cho hộ dân/HTX địa phương qua sàn đặc sản OCOP "Air-Ready".

> ⚠️ Đây là bản demo cho thuyết trình/cuộc thi. Mọi số liệu chuyến bay, giao thông, doanh thu đều được gắn nhãn **"Dữ liệu mô phỏng (Demo)"**.

---

## 1. Vấn đề & Giải pháp

Hành khách quá cảnh dài giờ tại Long Thành thường chỉ ngồi chờ trong sân bay, trong khi vùng Đồng Nai xung quanh có nhiều điểm đến văn hóa – sinh thái – làng nghề chưa được kết nối. AeroPulse giải quyết bài toán này bằng:

- Một **Rule-based Safety Engine** tính toán minh bạch thời gian còn lại an toàn trước giờ bay, tự động đề xuất và cắt giảm lộ trình khi có rủi ro giao thông — **không phó mặc việc tính giờ cho AI sinh text**.
- Một **sàn thương mại OCOP** cho phép khách mua đặc sản đạt chuẩn an ninh hàng không, nhận hàng qua locker thông minh trước giờ bay.
- Một **dashboard cộng đồng** giúp hộ dân/HTX theo dõi đơn hàng và doanh thu theo thời gian thực.

## 2. Bốn màn hình chính

| Route | Chức năng |
|---|---|
| `/` | Chọn chuyến bay mẫu (VN602 4h / KE475 6h / SQ185 10h), quét QR boarding pass (giả lập), chọn sở thích (Văn hóa, Sinh thái, Ẩm thực, Làng nghề) |
| `/explore` | AI Micro-Tour Explorer: timeline lộ trình theo giờ, bản đồ Leaflet (tự fallback SVG khi mất mạng), Safety Buffer Meter, nút giả lập kẹt xe cao tốc, modal công thức tính toán sống |
| `/market` | Sàn đặc sản OCOP "Air-Ready": 6 sản phẩm, huy hiệu chuẩn an ninh hàng không, QR truy xuất nguồn gốc, giỏ hàng + chọn Pick-up Locker, điểm AeroGreen Credit |
| `/merchant` | Dashboard hộ dân/cộng đồng: nhận đơn real-time, 4 KPI, biểu đồ doanh thu/lưu lượng khách, quản lý trạng thái đơn hàng |

Kèm theo **Stage Demo Bar** nổi (góc dưới màn hình) với 4 kịch bản bấm nhanh cho bài thuyết trình 90 giây, nút Reset dữ liệu, và ví **AeroGreen Credit** quy đổi voucher.

## 3. Thuật toán cốt lõi — Rule-based Safety Engine

File: [`src/lib/routingEngine.ts`](./src/lib/routingEngine.ts)

```
T_available = T_transit − (T_immigration + T_checkin + α · T_travel + B_safety)
```

| Biến | Ý nghĩa | Giá trị mặc định |
|---|---|---|
| `T_transit` | Tổng thời gian quá cảnh | theo chuyến bay đã chọn |
| `T_immigration` | Thời gian xuất/nhập cảnh ước tính | 45 phút |
| `T_checkin` | Quay lại ga, an ninh, ra cửa bay | 75 phút |
| `α` (alpha) | Hệ số mật độ giao thông | 1.0 bình thường · 1.2 đông nhẹ · 1.55 sự cố kẹt xe |
| `T_travel` | Tổng thời gian di chuyển khứ hồi bằng xe điện | tính theo tổ hợp điểm dừng |
| `B_safety` | Vùng đệm an toàn tối thiểu | 40 phút |

Khi `α` tăng (ví dụ bật **"Giả lập kẹt xe cao tốc"**) khiến vùng đệm tụt dưới ngưỡng an toàn, engine **tự động loại bỏ điểm dừng xa nhất/ưu tiên thấp nhất**, tính lại lộ trình, và trả về `replanReason` để hiển thị trực quan lý do thay đổi trên giao diện — tách bạch rõ với phần **AI Personalization** (gợi ý cá nhân hóa, có thể gắn Gemini API) ở `src/services/aiService.ts`.

## 4. Tech stack

- **Frontend**: React 18 + Vite + TypeScript, Tailwind CSS v4
- **Routing**: React Router
- **Bản đồ**: Leaflet + OpenStreetMap, có chế độ fallback bản đồ vector SVG tương tác khi mất mạng/tile lỗi
- **Biểu đồ**: Recharts
- **Icon**: lucide-react
- **QR code**: qrcode.react
- **Backend-as-a-service**: Supabase (Postgres + Realtime) cho đơn hàng đồng bộ thời gian thực giữa nhiều thiết bị; tự fallback về `localStorage` + `BroadcastChannel` nếu chưa cấu hình
- **AI (tuỳ chọn)**: Google Gemini API qua `src/services/aiService.ts`, tự fallback về gợi ý cục bộ nếu chưa có key
- **i18n**: VI / EN / KR, toàn bộ nhãn UI — `src/lib/i18n.ts`
- **PWA-ready**: `public/manifest.json` + meta viewport chuẩn mobile

## 5. Cấu trúc thư mục

```
src/
├─ data/mockData.ts        # Dữ liệu mẫu: chuyến bay, điểm dừng, sản phẩm OCOP
├─ lib/
│  ├─ routingEngine.ts     # Thuật toán Rule-based Safety Engine
│  └─ i18n.ts              # Từ điển đa ngôn ngữ VI/EN/KR
├─ context/AppContext.tsx  # State toàn cục + tích hợp Supabase Realtime
├─ services/
│  ├─ aiService.ts         # AI Personalization (Gemini, có fallback)
│  └─ supabaseClient.ts    # Khởi tạo Supabase client (an toàn khi thiếu env)
├─ components/             # UI dùng chung: Shell, RouteMap, Modal...
└─ pages/                  # Home, Explore, Market, Merchant
```

## 6. Chạy dự án local

Yêu cầu: Node.js ≥ 18.

```bash
git clone https://github.com/thao1123lls-code/aeropulse-dongnai.git
cd aeropulse-dongnai
npm install
npm run dev
```

Mở địa chỉ Vite hiện ra trong terminal (mặc định `http://localhost:5173`).

Build production và kiểm tra lỗi TypeScript:

```bash
npm run build
npm run preview
```

### Biến môi trường (tuỳ chọn)

Tạo file `.env` (xem mẫu ở `.env.example`):

```bash
VITE_SUPABASE_URL=            # URL project Supabase (API URL)
VITE_SUPABASE_ANON_KEY=       # Publishable/anon key
VITE_GEMINI_API_KEY=          # (tuỳ chọn) bật gợi ý AI thật thay vì gợi ý cục bộ
```

Nếu không cấu hình Supabase, app vẫn chạy đầy đủ tính năng, chỉ khác là đồng bộ đơn hàng giới hạn trong cùng một trình duyệt (qua `localStorage` + `BroadcastChannel`) thay vì giữa nhiều thiết bị.

## 7. Kiểm tra đồng bộ thời gian thực `/market` ↔ `/merchant`

1. Mở `/market` ở một tab/thiết bị (vd điện thoại quét QR demo), đặt một đơn hàng OCOP.
2. Mở `/merchant` ở tab/thiết bị khác (vd máy chiếu) — đơn hàng, KPI doanh thu và lượng CO₂ sẽ tự cập nhật kèm toast "Có đơn hàng mới!" mà **không cần tải lại trang**.
3. Nếu đã cấu hình Supabase, bước trên hoạt động **giữa các thiết bị khác nhau**; nếu không, chỉ hoạt động giữa các tab cùng trình duyệt.

## 8. Thiết lập Supabase (nếu tự dựng lại)

Schema cần thiết (bảng `orders`) nằm trong migration đã áp dụng cho project demo; để dựng ở project Supabase khác, chạy SQL sau trong SQL Editor:

```sql
create table public.orders (
  id text primary key,
  items jsonb not null default '[]',
  total integer not null default 0,
  co2 integer not null default 0,
  locker text not null default 'A1',
  status smallint not null default 0,
  hour smallint not null default 0,
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;
create policy "public read" on public.orders for select using (true);
create policy "public insert" on public.orders for insert with check (true);
create policy "public update" on public.orders for update using (true);
alter publication supabase_realtime add table public.orders;
```

> Chính sách RLS hiện cho phép đọc/ghi công khai, phù hợp tinh thần demo "không cần đăng nhập". Trước khi đưa ra ngoài phạm vi demo, nên bổ sung Supabase Auth hoặc ràng buộc RLS chặt hơn.

## 9. Phân quyền người dùng (Supabase Auth)

Hệ thống có 3 vai trò (`public.app_role`): `passenger` (khách, mặc định), `merchant` (hộ dân/HTX), `admin` (quản trị).

- **`/market`**: vẫn đặt hàng được **không cần đăng nhập** — đúng tinh thần demo "không yêu cầu đăng nhập phức tạp".
- **`/merchant`**: giờ **bắt buộc đăng nhập**. RLS trên bảng `orders` chỉ cho phép `select`/`update` với tài khoản có vai trò `merchant` hoặc `admin`; `insert` (đặt hàng từ `/market`) vẫn công khai.
- **Bootstrap tài khoản đầu tiên**: tài khoản **đầu tiên đăng ký** trên project Supabase sẽ tự động được gán vai trò `admin` (trigger `handle_new_user`). Các tài khoản đăng ký sau đó mặc định là `passenger`.
- **Cấp quyền merchant cho hộ dân/HTX**: admin chạy SQL (SQL Editor trên Supabase Dashboard):
  ```sql
  update public.profiles set role = 'merchant' where email = 'hop-tac-xa@example.com';
  ```

Để tạo tài khoản quản trị đầu tiên: mở `/merchant`, chọn "Đăng ký tài khoản mới", nhập email + mật khẩu bất kỳ.

## 10. Deploy

**Vercel**
```bash
npm i -g vercel
vercel
```
Hoặc kết nối trực tiếp repo GitHub này trong dashboard Vercel (import project → chọn repo → build command `npm run build`, output `dist`). File `vercel.json` đã cấu hình rewrite cho SPA routing.

**Netlify**
```bash
npm run build
netlify deploy --prod --dir=dist
```
File `public/_redirects` đã cấu hình sẵn cho SPA routing.

Nhớ thêm các biến môi trường `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (và `VITE_GEMINI_API_KEY` nếu dùng) vào phần Environment Variables của nền tảng deploy.

## 11. Bốn tính năng đột phá (nâng cấp 2026-12-30)

Toàn bộ 4 tính năng dưới đây chạy 100% client-side, không cần backend trả phí, và gắn nhãn rõ "Dữ liệu mô phỏng" ở mọi số liệu minh hoạ.

1. **Circadian Jet-Lag Matcher** (`src/lib/circadianEngine.ts`) — mỗi chuyến bay mẫu có điểm khởi hành + múi giờ (London UTC+0, Seoul UTC+9, Sydney UTC+11) và số giờ bay. Hệ thống tính "giờ đồng hồ sinh học" (bio hour) tại thời điểm hạ cánh để xếp vào 1 trong 3 trạng thái: `Gentle Recovery`, `Light Reset`, `High Energy`. `routingEngine.ts` dùng trạng thái này để cộng/trừ điểm ưu tiên cho từng điểm dừng theo mức năng lượng (`energy: 1–3`) của điểm đó. Thẻ giải thích khoa học hiển thị trên `/explore`.
2. **AI Customs & Carry-on Guard** (`src/lib/customsRules.ts`) — trên `/market`, chọn quốc gia điểm đến tiếp theo (Úc, Nhật, EU, Mỹ, Hàn Quốc); mỗi sản phẩm được gắn huy hiệu xanh/vàng/đỏ theo 2 tiêu chí: chất lỏng <100ml và quy định kiểm dịch/hải quan cơ bản (mô phỏng, không phải tư vấn pháp lý chính thức). Nút "Xuất thẻ khai báo (Customs Card)" mở modal song ngữ kèm mã QR.
3. **Split-Screen Voice Bridge** (`src/components/VoiceBridgeModal.tsx`) — nút "Giao tiếp song ngữ với Hộ dân" ở điểm dừng Lộc An – Bình Sơn trên `/explore` và trên `/merchant`. Giao diện chia đôi màn hình (nửa trên xoay 180° cho khách quốc tế đối diện). Dùng `SpeechRecognition`/`speechSynthesis` của trình duyệt; tự động hiện nút câu thoại mẫu (phrasebook VI/EN/KR) khi trình duyệt không hỗ trợ micro hoặc môi trường quá ồn.
4. **Aerotropolis Spillover Simulator** (`src/lib/spilloverModel.ts`, tab "Mô phỏng lan tỏa kinh tế" trong `/merchant`) — hai thanh trượt *tỷ lệ giữ chân khách quá cảnh (1–10%)* và *chi tiêu trung bình/khách ($35–120)* cập nhật thời gian thực: doanh thu giữ lại, số hộ dân/nghệ nhân hưởng lợi, kg CO₂ cắt giảm, và biểu đồ phân bổ theo 4 cụm cộng đồng (Lộc An–Bình Sơn, Tân Triều, Biên Hòa, Trị An) bằng `recharts`. Công thức ước tính hiển thị dưới biểu đồ.

## 12. Giấy phép

Mã nguồn phục vụ mục đích demo/thuyết trình. Vui lòng liên hệ nhóm phát triển trước khi sử dụng cho mục đích thương mại.
