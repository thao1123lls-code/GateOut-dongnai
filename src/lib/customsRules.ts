import type {L,Product,ProductCategory} from '../data/mockData';
// Dữ liệu mô phỏng: quy tắc tổng quát để minh hoạ, KHÔNG phải tư vấn hải quan/kiểm dịch chính thức.
export type Country='AU'|'JP'|'EU'|'US'|'KR';
export const COUNTRIES:{code:Country;name:L}[]=[
 {code:'AU',name:['Úc','Australia','호주']},
 {code:'JP',name:['Nhật Bản','Japan','일본']},
 {code:'EU',name:['Liên minh châu Âu','European Union','유럽연합']},
 {code:'US',name:['Mỹ','United States','미국']},
 {code:'KR',name:['Hàn Quốc','Korea','한국']},
];
// Nhóm nước có kiểm dịch sinh học (biosecurity) nghiêm ngặt hơn với nông sản (mô phỏng, mang tính minh hoạ).
const STRICT_BIOSECURITY:Country[]=['AU','JP'];
export type Badge='green'|'yellow'|'red';
export interface CheckResult{badge:Badge;reasons:L[]}

export interface CarryOnProduct{
 category:ProductCategory;
 volumeMl?:number;
 sharp?:boolean;
 name?:L;
}

export function checkProduct(p:CarryOnProduct,country:Country):CheckResult{
 const reasons:L[]=[];
 let badge:Badge='green';
 const bump=(b:Badge)=>{const order:Badge[]=['green','yellow','red'];if(order.indexOf(b)>order.indexOf(badge))badge=b;};

 if(p.sharp){
  bump('red');
  reasons.push(['Vật sắc nhọn — không được mang trong hành lý xách tay; cần kiểm tra quy định đóng gói và kiện cước riêng.','Sharp item — not allowed in carry-on baggage; check the rules for checked baggage and packaging.','날카로운 물품은 기내 반입이 금지되며 위탁 수하물 및 포장 규정을 확인해야 합니다.']);
 }

 if(p.category==='liquid'){
  if((p.volumeMl??0)>100){
   bump('red');
   reasons.push(['Chất lỏng vượt quá 100ml — không được mang theo hành lý xách tay lên máy bay.','Liquid exceeds 100 ml — not permitted in carry-on baggage.','액체가 100ml를 초과하여 기내 반입이 불가합니다.']);
  }else{
   bump('yellow');
   reasons.push(['Chất lỏng dưới 100ml — cần để trong túi nhựa trong suốt theo quy định an ninh hàng không.','Under 100 ml — must be placed in a clear resealable bag per airport security rules.','100ml 미만이며, 공항 보안 규정에 따라 투명 지퍼백에 보관해야 합니다.']);
  }
 }
 if(p.category==='food-dry'){
  if(STRICT_BIOSECURITY.includes(country)){
   bump('red');
   reasons.push(['Nông sản khô/chế biến thô thuộc diện kiểm dịch sinh học nghiêm ngặt tại điểm đến này, có thể bị giữ lại hoặc tiêu huỷ.','Dried agricultural products fall under strict biosecurity rules at this destination and may be confiscated.','건조 농산물은 이 목적지의 엄격한 검역 규정 대상이며 압수될 수 있습니다.']);
  }else{
   bump('yellow');
   reasons.push(['Nên khai báo thực phẩm có nguồn gốc thực vật khi nhập cảnh theo quy định hải quan nước đến.','Declare plant-derived food items on arrival per destination customs rules.','입국 시 목적지 세관 규정에 따라 식물성 식품을 신고하는 것이 좋습니다.']);
  }
 }
 if(p.category==='food-processed'){
  if(STRICT_BIOSECURITY.includes(country)){
   bump('yellow');
   reasons.push(['Thực phẩm đã chế biến/đóng gói kín thường được chấp nhận nhưng bắt buộc khai báo tại quầy hải quan.','Sealed processed food is usually accepted but must be declared at the customs counter.','밀봉 가공식품은 보통 허용되나 세관 신고가 필수입니다.']);
  }else{
   bump('yellow');
   reasons.push(['Nên khai báo thực phẩm khi nhập cảnh theo quy định hải quan nước đến.','Declare food items on arrival per destination customs rules.','입국 시 목적지 세관 규정에 따라 식품 신고를 권장합니다.']);
  }
 }
 if(p.category==='craft'){
  reasons.push(['Hàng thủ công không phải thực phẩm/chất lỏng — đạt chuẩn hành lý xách tay, không thuộc diện kiểm dịch.','Non-food, non-liquid craft item — meets carry-on standards and is not subject to biosecurity checks.','비식품·비액체 공예품으로 기내 반입 기준을 충족하며 검역 대상이 아닙니다.']);
 }
 if(p.category==='fresh'){
  if(STRICT_BIOSECURITY.includes(country)){
   bump('red');
   reasons.push(['Trái cây tươi thuộc diện kiểm dịch sinh học nghiêm ngặt tại điểm đến này, có thể bị giữ lại hoặc tiêu huỷ.','Fresh fruit falls under strict biosecurity rules at this destination and may be confiscated.','신선 과일은 이 목적지의 엄격한 검역 규정 대상이며 압수될 수 있습니다.']);
  }else{
   bump('yellow');
   reasons.push(['Nên khai báo trái cây tươi khi nhập cảnh theo quy định hải quan nước đến.','Declare fresh fruit on arrival per destination customs rules.','입국 시 목적지 세관 규정에 따라 신선 과일 신고를 권장합니다.']);
  }
 }
 return {badge,reasons};
}

export const CATEGORY_LABEL:Record<ProductCategory,L>={
 'liquid':['Chất lỏng','Liquid','액체'],
 'food-dry':['Nông sản khô','Dried agricultural product','건조 농산물'],
 'food-processed':['Thực phẩm chế biến','Processed food','가공식품'],
 'craft':['Hàng thủ công','Craft item','공예품'],
 'fresh':['Trái cây tươi','Fresh fruit','신선 과일'],
};
export const BADGE_LABEL:Record<Badge,L>={
 green:['Đạt chuẩn','Compliant','적합'],
 yellow:['Cần khai báo','Needs declaration','신고 필요'],
 red:['Không nên mang','Not recommended','반입 비권장'],
};
