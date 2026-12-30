export type L=[string,string,string];
export type Tag='culture'|'eco'|'food'|'craft';
export type Energy=1|2|3; // 1=tĩnh lặng/phục hồi, 2=vừa phải, 3=sôi động
export interface Stop{id:string;name:L;tags:Tag[];travel:number;visit:number;priority:number;km:number;pos:[number,number];energy:Energy}
export const AIRPORT:[number,number]=[10.776,107.041];
// origin: toạ độ thành phố khởi hành (để vẽ bản đồ). originTz: lệch múi giờ UTC. flyHours: giờ bay ước tính tới Long Thành (mô phỏng).
export interface Flight{code:string;minutes:number;origin:[number,number];originName:L;originTz:number;flyHours:number}
export const FLIGHTS:Flight[]=[
{code:'VN602',minutes:240,origin:[51.5072,-0.1276],originName:['London','London','런던'],originTz:0,flyHours:13},
{code:'KE475',minutes:360,origin:[37.566,126.978],originName:['Seoul','Seoul','서울'],originTz:9,flyHours:5},
{code:'SQ185',minutes:600,origin:[-33.8688,151.2093],originName:['Sydney','Sydney','시드니'],originTz:11,flyHours:8}];
export const STOPS:Stop[]=[
{id:'locan',name:['Ẩm thực & văn hóa Lộc An – Bình Sơn','Loc An – Binh Son food & culture','록안–빈선 음식·문화'],tags:['food','culture'],travel:15,visit:40,priority:3,km:10,pos:[10.79,106.99],energy:3},
{id:'gom',name:['Không gian Gốm Biên Hòa','Bien Hoa pottery space','비엔호아 도자기 공방'],tags:['craft','culture'],travel:45,visit:45,priority:4,km:40,pos:[10.945,106.82],energy:2},
{id:'buoi',name:['Làng bưởi Tân Triều','Tan Trieu pomelo village','떤찌에우 포멜로 마을'],tags:['food','eco'],travel:60,visit:60,priority:5,km:50,pos:[11.01,106.8],energy:2},
{id:'trian',name:['Sinh thái ven hồ Trị An','Tri An lakeside nature','찌안 호수 생태 체험'],tags:['eco'],travel:75,visit:60,priority:2,km:70,pos:[11.11,107.03],energy:1}];
export type ProductCategory='liquid'|'food-dry'|'food-processed'|'craft';
export interface Product{id:string;name:L;price:number;coop:string;badge:L;co2:number;image:string;category:ProductCategory;volumeMl?:number;sharp?:boolean}
export const PRODUCTS:Product[]=(()=>{
const carry:L=['Đạt chuẩn xách tay','Cabin friendly','기내 반입 가능'],vac:L=['Hút chân không','Vacuum packed','진공 포장'],ml:L=['Dung tích < 100ml','Under 100 ml','100ml 미만'];
const p=(id:string,name:L,price:number,coop:string,badge:L,co2:number,image:string,category:ProductCategory,volumeMl?:number):Product=>({id,name,price,coop,badge,co2,image,category,volumeMl});
return [p('mut',['Mứt vỏ bưởi','Pomelo peel candy','포멜로 껍질 정과'],85000,'HTX Tân Triều',carry,120,'/products/pomelo-candy.png','food-processed'),
p('tra',['Trà bưởi','Pomelo tea','포멜로 차'],95000,'HTX Tân Triều',vac,100,'/products/pomelo-tea.png','food-dry'),
p('dieu',['Hạt điều rang củi','Wood-roasted cashews','장작 로스팅 캐슈넛'],160000,'Hộ dân Lộc An',vac,150,'/products/cashew.png','food-processed'),
p('gom',['Gốm mini Biên Hòa','Mini Bien Hoa pottery','비엔호아 미니 도자기'],220000,'HTX Gốm Biên Hòa',carry,200,'/products/pottery.png','craft'),
p('tinhdau',['Tinh dầu bưởi 50ml','Pomelo oil 50 ml','포멜로 오일 50ml'],130000,'HTX Tân Triều',ml,80,'/products/pomelo-oil.png','liquid',50),
p('tui',['Túi đan thủ công','Handwoven bag','수공예 가방'],190000,'Cộng đồng Bình Sơn',carry,180,'/products/woven-bag.png','craft')];})();
