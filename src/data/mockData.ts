export type L=[string,string,string];
export type Tag='culture'|'eco'|'food'|'craft';
export type Energy=1|2|3; // 1=tĩnh lặng/phục hồi, 2=vừa phải, 3=sôi động
export interface Stop{id:string;name:L;tags:Tag[];travel:number;visit:number;priority:number;km:number;pos:[number,number];energy:Energy}
export const AIRPORT:[number,number]=[10.776,107.041];
// origin: toạ độ thành phố khởi hành (để vẽ bản đồ). originTz: lệch múi giờ UTC. flyHours: giờ bay ước tính tới Long Thành (mô phỏng).
export interface Flight{code:string;minutes:number;origin:[number,number];originName:L;originTz:number;flyHours:number;airline:string;departure:string;arrival:string;price:number}
export const FLIGHTS:Flight[]=[
{code:'VN602',minutes:240,origin:[51.5072,-0.1276],originName:['London','London','런던'],originTz:0,flyHours:13,airline:'Vietnam Airlines',departure:'08:00',arrival:'21:00',price:661853},
{code:'KE475',minutes:360,origin:[37.566,126.978],originName:['Seoul','Seoul','서울'],originTz:9,flyHours:5,airline:'Korean Air',departure:'10:30',arrival:'15:30',price:1220000},
{code:'SQ185',minutes:600,origin:[-33.8688,151.2093],originName:['Sydney','Sydney','시드니'],originTz:11,flyHours:8,airline:'Singapore Airlines',departure:'19:40',arrival:'03:40 (+1)',price:2100000}];
export const STOPS:Stop[]=[
{id:'locan',name:['Ẩm thực & văn hóa Lộc An – Bình Sơn','Loc An – Binh Son food & culture','록안–빈선 음식·문화'],tags:['food','culture'],travel:15,visit:40,priority:3,km:10,pos:[10.79,106.99],energy:3},
{id:'gom',name:['Không gian Gốm Biên Hòa','Bien Hoa pottery space','비엔호아 도자기 공방'],tags:['craft','culture'],travel:45,visit:45,priority:4,km:40,pos:[10.945,106.82],energy:2},
{id:'buoi',name:['Làng bưởi Tân Triều','Tan Trieu pomelo village','떤찌에우 포멜로 마을'],tags:['food','eco'],travel:60,visit:60,priority:5,km:50,pos:[11.01,106.8],energy:2},
{id:'trian',name:['Sinh thái ven hồ Trị An','Tri An lakeside nature','찌안 호수 생태 체험'],tags:['eco'],travel:75,visit:60,priority:2,km:70,pos:[11.11,107.03],energy:1}];
export type ProductCategory='liquid'|'food-dry'|'food-processed'|'craft'|'fresh';
export interface Product{id:string;name:L;price:number;coop:string;badge:L;co2:number;image:string;category:ProductCategory;volumeMl?:number;sharp?:boolean;weightGrams?:number}
export const PRODUCTS:Product[]=(()=>{
const carry:L=['Đạt chuẩn xách tay','Cabin friendly','기내 반입 가능'],vac:L=['Hút chân không','Vacuum packed','진공 포장'],ml:L=['Dung tích < 100ml','Under 100 ml','100ml 미만'];
const defaultWeight=(category:ProductCategory,volumeMl?:number)=>category==='liquid'?(volumeMl??100):category==='fresh'?1000:category==='craft'?300:500;
const p=(id:string,name:L,price:number,coop:string,badge:L,co2:number,image:string,category:ProductCategory,volumeMl?:number,weightGrams?:number):Product=>({id,name,price,coop,badge,co2,image,category,volumeMl,weightGrams:weightGrams??defaultWeight(category,volumeMl)});
return [p('mut',['Mứt vỏ bưởi','Pomelo peel candy','포멜로 껍질 정과'],85000,'HTX Tân Triều',carry,120,'/products/pomelo-candy.png','food-processed'),
p('tra',['Trà bưởi','Pomelo tea','포멜로 차'],95000,'HTX Tân Triều',vac,100,'/products/pomelo-tea.png','food-dry'),
p('dieu',['Hạt điều rang củi','Wood-roasted cashews','장작 로스팅 캐슈넛'],160000,'Hộ dân Lộc An',vac,150,'/products/cashew.png','food-processed'),
p('gom',['Gốm mini Biên Hòa','Mini Bien Hoa pottery','비엔호아 미니 도자기'],220000,'HTX Gốm Biên Hòa',carry,200,'/products/pottery.png','craft'),
p('tinhdau',['Tinh dầu bưởi 50ml','Pomelo oil 50 ml','포멜로 오일 50ml'],130000,'HTX Tân Triều',ml,80,'/products/pomelo-oil.png','liquid',50),
p('tui',['Túi đan thủ công','Handwoven bag','수공예 가방'],190000,'Cộng đồng Bình Sơn',carry,180,'/products/woven-bag.png','craft'),
p('bot-cacao-bungo',['Bột cacao 3 in 1 BUNGO','BUNGO 3-in-1 cacao powder','BUNGO 3in1 코코아 파우더'],0,'Công ty TNHH Ca cao Trọng Đức',carry,0,'/products/bot-cacao-bungo.jpg','food-processed'),
p('chocolate-trongduc',['Chocolate hạt điều Trọng Đức','Trong Duc cashew chocolate','쫑득 캐슈넛 초콜릿'],0,'Công ty TNHH Ca cao Trọng Đức',carry,0,'/products/chocolate-trongduc.jpg','food-processed'),
p('buoi-duong-tantrieu',['Bưởi đường lá cam Tân Triều','Tan Trieu green-rind pomelo','떤찌에우 그린링 포멜로'],0,'HTX Tân Triều',carry,0,'/products/buoi-duong-tantrieu.jpg','fresh'),
p('ruou-buoi-tantrieu',['Rượu bưởi Tân Triều','Tan Trieu pomelo wine','떤찌에우 포멜로 와인'],0,'HTX Tân Triều',ml,0,'/products/ruou-buoi-tantrieu.jpg','liquid',750),
p('mut-vo-buoi-saydeo',['Mứt vỏ bưởi sấy dẻo Tân Triều','Tan Trieu dried pomelo peel candy','떤찌에우 건조 포멜로 껍질 정과'],0,'HTX Tân Triều',carry,0,'/products/mut-vo-buoi-saydeo.jpg','food-processed'),
p('xoai-saydeo-thuanhuong',['Xoài sấy dẻo Thuận Hương','Thuan Huong dried mango','투안흐엉 건조 망고'],0,'Cơ sở sản xuất Thuận Hương',carry,0,'/products/xoai-saydeo-thuanhuong.jpg','food-dry'),
p('mit-say',['Mít sấy giòn / Mít ướt sấy','Dried jackfruit','건조 잭프루트'],0,'Cơ sở sản xuất Đồng Nai',carry,0,'/products/mit-say.jpg','food-dry'),
p('ca-phe-phin-phuthanh',['Cà phê phin giấy Phú Thanh','Phu Thanh coffee drip paper','푸탄 커피 드립 페이퍼'],0,'Công ty Phú Thanh Coffee',carry,0,'/products/ca-phe-phin-phuthanh.jpg','food-dry'),
p('ca-phe-chon',['Cà phê chồn rang mộc','Weasel coffee roasted pure','야생 커피 로스트'],0,'Cơ sở cà phê Đồng Nai',carry,0,'/products/ca-phe-chon.jpg','food-dry'),
p('tra-phuhoi',['Trà Phú Hội','Phu Hoi tea','푸호이 차'],0,'Cơ sở Trà Phú Hội',carry,0,'/products/tra-phuhoi.jpg','food-dry'),
p('mat-ong-longkhanh',['Mật ong thiên nhiên Long Khánh','Long Khanh natural honey','롱카인 천연 꿀'],0,'Cơ sở mật ong Long Khánh',vac,0,'/products/mat-ong-longkhanh.jpg','food-processed',undefined,500),
p('to-yen',['Tổ yến tinh chế / Yến chưng sẵn','Refined bird nest / ready bird nest','정제 연꽃 / 즉석 연꽃'],0,'Cơ sở yến Đồng Nai',carry,0,'/products/to-yen.jpg','food-dry'),
p('ho-tieu',['Hồ tiêu đen nguyên hạt / Tiêu sọ Đồng Nai','Dong Nai black pepper','동나이 흑후추'],0,'Cơ sở tiêu Đồng Nai',carry,0,'/products/ho-tieu.jpg','food-dry')];})();
