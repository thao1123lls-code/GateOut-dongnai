import type {L} from '../data/mockData';
// Dữ liệu mô phỏng: toàn bộ con số trong module này là ước tính minh hoạ cho demo, không phải số liệu khảo sát thực tế.
export const DAILY_TRANSIT_PASSENGERS=5000; // ước tính số khách quá cảnh/ngày giai đoạn đầu khai thác Long Thành
export const USD_TO_VND=25400;
export const CO2_PER_RIDER_G=150; // CO2 tiết kiệm mỗi khách dùng xe điện trung chuyển so với xe xăng tương đương
export const USD_PER_HOUSEHOLD_SLOT=45; // mỗi 45 USD doanh thu giữ lại/ngày ước tính nuôi sống 1 đầu việc hộ dân/nghệ nhân

export const CLUSTERS:{id:string;name:L;share:number}[]=[
 {id:'locan',name:['Lộc An – Bình Sơn','Loc An – Binh Son','록안–빈선'],share:.30},
 {id:'tantrieu',name:['Tân Triều','Tan Trieu','떤찌에우'],share:.30},
 {id:'bienhoa',name:['Biên Hòa','Bien Hoa','비엔호아'],share:.25},
 {id:'trian',name:['Trị An','Tri An','찌안'],share:.15},
];
export interface SpilloverResult{customers:number;revenueUSD:number;revenueVND:number;households:number;co2kg:number;byCluster:{id:string;name:L;value:number}[]}

export function simulate(retentionPct:number,avgSpendUSD:number):SpilloverResult{
 const customers=Math.round(DAILY_TRANSIT_PASSENGERS*(retentionPct/100));
 const revenueUSD=Math.round(customers*avgSpendUSD);
 const households=Math.max(0,Math.round(revenueUSD/USD_PER_HOUSEHOLD_SLOT));
 const co2kg=Math.round((customers*CO2_PER_RIDER_G)/100)/10;
 const byCluster=CLUSTERS.map(c=>({id:c.id,name:c.name,value:Math.round(revenueUSD*c.share)}));
 return {customers,revenueUSD,revenueVND:Math.round(revenueUSD*USD_TO_VND),households,co2kg,byCluster};
}
