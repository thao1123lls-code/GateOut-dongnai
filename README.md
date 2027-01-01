# GateOut Đồng Nai

> Nền tảng PWA hỗ trợ hành khách quá cảnh tại Sân bay Quốc tế Long Thành kết nối lộ trình an toàn, đặc sản OCOP Đồng Nai, soát hành lý cabin X-Ray và cộng đồng địa phương theo thời gian thực.

[![React](https://img.shields.io/badge/React-18-0F263D?style=flat&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-4A8BAB?style=flat&logo=vite)](https://vite.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Cloud-166534?style=flat&logo=supabase)](https://supabase.com/)

---

## Tổng quan

GateOut Đồng Nai giúp hành khách tận dụng thời gian quá cảnh để khám phá Đồng Nai trong giới hạn an toàn trước giờ bay. Hệ thống kết hợp các công cụ tính toán lộ trình có thể giải thích, danh mục OCOP, soát hành lý, đặt hàng, truy xuất sản phẩm và bảng điều hành cho Hộ dân / HTX.

Các số liệu chuyến bay, doanh thu, giao thông, đơn hàng và sản phẩm dùng để minh họa trong demo đều được ghi nhận là dữ liệu mô phỏng; nội dung không thay thế quy định hải quan, kiểm dịch hoặc an ninh hàng không chính thức.

## Tính năng chính

### Cho hành khách quá cảnh

- Chọn chuyến bay mẫu, điểm xuất phát, ngày bay, hạng ghế và số hành khách.
- Xem lộ trình theo thời gian với bản đồ vệ tinh Leaflet.
- Tính quỹ thời gian an toàn trước giờ khởi hành bằng Rule-based Safety Engine.
- Theo dõi Thanh Đếm Ngược An Toàn Quá Cảnh Xuyên Suốt (Live Gate-Back Bar), tự trừ thời gian theo cảnh báo giao thông và điều hướng về Nhà ga T1.
- Theo dõi trạng thái đồng hồ sinh học và điều chỉnh lộ trình phù hợp.
- Soát cơ bản quy định hải quan, chất lỏng và kiểm dịch đa chặng.
- Mua đặc sản OCOP, tạo giỏ hàng, chọn Locker nhận hàng và xuất thẻ khai báo.
- Kiểm tra hành lý Cabin X-Ray theo giới hạn 7 kg, 1 L / 100 ml và tự động chia Cabin / Locker.
- Quét QR truy xuất nguồn gốc từng sản phẩm.
- Giao tiếp song ngữ VI / EN / KR bằng văn bản, giọng nói hoặc mẫu câu nhanh.

### Cho Hộ dân / HTX OCOP

- Đăng nhập riêng theo vai trò `MERCHANT`.
- Quản lý đơn hàng OCOP và trạng thái xử lý.
- Cập nhật mã Locker khi bàn giao.
- Quản lý danh mục sản phẩm, giá, mô tả, kho hàng và trạng thái còn hàng.
- Cập nhật tên gian hàng, địa chỉ, số điện thoại và trạng thái nhận đơn.
- Theo dõi đơn mới và dữ liệu thời gian thực qua Supabase Realtime.

### Cho Quản trị viên

- Đăng nhập riêng theo vai trò `ADMIN`.
- Theo dõi dữ liệu tổng hợp và trạng thái hệ thống.
- Điều phối hệ số giao thông mô phỏng.
- Duyệt hoặc thu hồi trạng thái sản phẩm OCOP Air-Ready.
- Truy cập mô phỏng lan tỏa kinh tế đô thị sân bay.

## Các trang trong ứng dụng

| Route | Chức năng |
|---|---|
| `/` | Trang chủ, giới thiệu nền tảng, chọn chuyến bay và sở thích |
| `/login` | Cổng đăng nhập / đăng ký theo vai trò Hành khách, Hộ dân / HTX và Quản trị |
| `/explore` | Lộ trình quá cảnh, Safety Buffer, bản đồ, Circadian Engine và Voice Bridge |
| `/market` | Sàn OCOP, giỏ hàng, Locker, hải quan, thẻ khai báo và truy xuất QR |
| `/xray` | Máy soi Cabin X-Ray, giới hạn hành lý và phân chia Cabin / Locker |
| `/product/:id` | Chi tiết và truy xuất một sản phẩm OCOP |
| `/trace/:id` | Trang truy xuất bằng mã QR |
| `/merchant` | Bảng điều hành dành cho Hộ dân / HTX |
| `/admin` | Bảng điều phối dành cho Quản trị viên |
| `/privacy` | Chính sách quyền riêng tư |
| `/auth/callback` | Xử lý callback xác nhận email và phiên đăng nhập |

## Công nghệ

- React 18 + TypeScript
- Vite 6
- React Router
- Tailwind CSS 4
- Leaflet + OpenStreetMap
- Recharts
- Lucide React
- QRCode React
- Supabase Auth, Postgres, Realtime và Row Level Security
- Google Translate widget nội bộ cho các ngôn ngữ giao diện mở rộng
- Web Speech / SpeechSynthesis và mẫu câu đa ngôn ngữ

## Phân quyền

Ứng dụng có ba vai trò chính trong hồ sơ `public.profiles`:

| Vai trò | Quyền truy cập chính |
|---|---|
| `PASSENGER` | `/explore`, `/market`, `/xray`, ví AeroGreen và đơn hàng của chính mình |
| `MERCHANT` | `/merchant`, quản lý đơn và sản phẩm thuộc phạm vi giao dịch của hộ dân / HTX |
| `ADMIN` | `/admin`, duyệt OCOP, điều phối giao thông và thống kê tổng hợp |

Quyền route được kiểm tra trên giao diện và được siết lại bằng Supabase RLS ở backend. Người dùng không thể tự cấp vai trò `ADMIN` qua metadata đăng ký; logic tạo hồ sơ luôn ép vai trò khách đăng ký thông thường về `PASSENGER`, trừ luồng đăng ký Hộ dân có kiểm tra nghiệp vụ.

## Chạy dự án local

### Yêu cầu

- Node.js 18 trở lên
- npm
- Supabase project nếu cần đăng nhập, đơn hàng realtime hoặc quản lý dữ liệu cloud

### Cài đặt

```bash
git clone https://github.com/thao1123lls-code/GateOut-dongnai.git
cd GateOut-dongnai
npm install
npm run dev
```

Mặc định ứng dụng chạy tại:

```text
http://localhost:5173
```

### Cấu hình môi trường

Tạo `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Điền cấu hình Supabase:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable-or-anon-key>
```

Tùy chọn, cấu hình Gemini nếu cần bật gợi ý AI:

```env
VITE_GEMINI_API_KEY=<api-key>
```

Không đưa `service_role key` hoặc khóa bí mật vào frontend, Git hoặc biến `VITE_*`.

Khi chưa cấu hình Supabase, ứng dụng vẫn chạy ở chế độ demo/local bằng `localStorage` và dữ liệu mô phỏng. Khi đăng nhập được cấu hình, đơn hàng và sản phẩm có thể đồng bộ realtime trên Supabase.

## Thiết lập Supabase

Các migration SQL nằm trong thư mục `supabase/migrations`.

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push --remote
```

Trong Supabase Dashboard, cấu hình Authentication:

- Email provider được bật.
- Site URL trỏ đến domain ứng dụng.
- Redirect URL cho local phát triển:

```text
http://localhost:5173/auth/callback
```

- Thêm domain production tương ứng nếu đã deploy.

Bảng dữ liệu chính:

- `public.profiles`
- `public.products`
- `public.orders`
- `public.merchants`
- `public.system_config`

Các migration cập nhật role, profile Hộ dân, danh mục sản phẩm, tồn kho, trạng thái đơn, Locker và chính sách RLS.

## Tài khoản demo

Mật khẩu demo cần được quản trị viên thiết lập hoặc reset trong Supabase Dashboard; không lưu password hoặc secret trong mã nguồn.

Ví dụ tài khoản mẫu:

| Vai trò | Email |
|---|---|
| Hành khách | `passenger.lt@dongnai-air.vn` |
| Hộ dân / HTX | `merchant.lt@dongnai-air.vn` |
| Quản trị viên | `admin.lt@dongnai-air.vn` |

Tài khoản Hành khách hoặc Hộ dân mới chỉ được gán quyền phù hợp qua Auth trigger và profile; tài khoản Quản trị phải được cấp thủ công bởi quản trị Supabase.

## Kiểm tra và build

Kiểm tra TypeScript:

```bash
npx tsc --noEmit
```

Build production:

```bash
npm run build
```

Chạy bản build:

```bash
npm run preview
```

Output production được tạo tại thư mục `dist`.

## Kiểm tra luồng Realtime

1. Đăng nhập tài khoản Hộ dân hoặc Hành khách phù hợp.
2. Mở `/market` ở trình duyệt thứ nhất.
3. Thêm OCOP vào giỏ và đặt hàng.
4. Mở `/merchant` ở trình duyệt thứ hai.
5. Xác nhận đơn mới xuất hiện mà không tải lại trang.
6. Cập nhật trạng thái và nhập mã Locker.
7. Kiểm tra đơn trạng thái đồng bộ ở Hành khách và Admin.

Không cấu hình Supabase thì luồng Realtime chỉ hoạt động trong phạm vi browser/localStorage.

### Kiểm chứng Live Gate-Back Realtime trong 3 giây

1. Mở `/admin` và `/explore` hoặc `/market` trong hai tab cùng origin; đăng nhập tài khoản Quản trị ở tab `/admin`.
2. Ở `/admin`, chọn **Đông nhẹ** hoặc **Kẹt xe cao tốc**.
3. Trong tối đa 3 giây, kiểm tra thanh Live Gate-Back ở tab Hành khách đổi trạng thái và hiện thời gian bị trừ. Với Supabase đã cấu hình, thanh nhận cập nhật từ kênh `traffic-live`; ở chế độ demo/local, hai tab đồng bộ qua `localStorage`.

Bật âm thanh trên thanh Live Gate-Back nếu muốn nghe tín hiệu cảnh báo; trình duyệt chỉ phát âm sau thao tác bật của người dùng.

## Đa ngôn ngữ

Ứng dụng hỗ trợ:

- Tiếng Việt
- English
- 한국어

Ngôn ngữ được chọn từ Header; bộ dịch cục bộ nằm trong `src/lib/i18n.ts` và `src/lib/globalLanguage.ts`. Một số ngôn ngữ bổ sung có thể được hỗ trợ qua Google Translate widget nội bộ.

## Cấu trúc thư mục

```text
src/
├─ components/          # Header, Footer, Modal, bản đồ và Voice Bridge
├─ context/             # State toàn ứng dụng, phiên đăng nhập và đơn hàng
├─ data/                # Dữ liệu chuyến bay và sản phẩm OCOP
├─ lib/                 # Routing Engine, X-Ray rules, i18n và RBAC
├─ pages/               # Home, Explore, Market, X-Ray, Merchant, Admin
├─ services/            # Supabase, Auth, dữ liệu và AI fallback
public/
└─ products/            # Hình ảnh đặc sản OCOP
supabase/
└─ migrations/          # Migration bảng dữ liệu và chính sách RLS
```

## Deploy

### Vercel

```bash
npm i -g vercel
vercel
```

Hoặc import repository vào Vercel và cấu hình:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

File `vercel.json` đã cấu hình rewrite cho SPA routing.

### Netlify

```bash
npm run build
npx netlify deploy --prod --dir=dist
```

## Bản quyền

Mã nguồn phục vụ mục đích demo, nghiên cứu và thuyết trình. Liên hệ nhóm phát triển trước khi sử dụng thương mại.
