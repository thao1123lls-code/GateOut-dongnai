import type {L,Energy} from '../data/mockData';
// Dữ liệu mô phỏng: ước tính đồng hồ sinh học, không thay thế tư vấn y khoa.
export type ChronoMode='gentle'|'light'|'high';
export interface Chrono{mode:ChronoMode;bioHour:number;localHour:number}

export const CHRONO_LABEL:Record<ChronoMode,L>={
 gentle:['Hồi phục nhẹ (Gentle Recovery)','Gentle Recovery','가벼운 회복 (Gentle Recovery)'],
 light:['Tiếp xúc ánh sáng (Light Reset)','Light Reset','빛 노출 리셋 (Light Reset)'],
 high:['Khám phá sôi động (High Energy)','High Energy','활발한 탐험 (High Energy)'],
};
export const CHRONO_EXPLAIN:Record<ChronoMode,L>={
 gentle:['Đồng hồ sinh học của bạn đang ở giữa đêm — cơ thể cần nghỉ ngơi, ưu tiên điểm dừng yên tĩnh, thời lượng ngắn.','Your body clock reads deep night — your body needs rest, so calm, short stops are prioritized.','신체 시계가 한밤중입니다 — 휴식이 필요하므로 조용하고 짧은 체험이 우선됩니다.'],
 light:['Đồng hồ sinh học đang trong khung chuyển giao sáng/tối — tiếp xúc ánh sáng tự nhiên ngoài trời giúp điều chỉnh nhịp sinh học nhanh hơn.','Your body clock is in a light-transition window — natural outdoor light exposure helps reset it faster.','신체 시계가 빛 전환 구간에 있습니다 — 자연광 노출이 리듬 조정에 도움이 됩니다.'],
 high:['Đồng hồ sinh học đang ở khung ban ngày tỉnh táo — phù hợp trải nghiệm sôi động, nhiều điểm dừng.','Your body clock is in the alert daytime window — great for lively, multi-stop exploring.','신체 시계가 활동적인 낮 시간대입니다 — 활기찬 다중 체험에 적합합니다.'],
};
export function assess(originTz:number,flyHours:number,now:Date=new Date()):Chrono{
 const ICT=7;
 const nowUTCHour=now.getUTCHours()+now.getUTCMinutes()/60;
 const arrivalUTC=nowUTCHour+flyHours;
 const localHour=((arrivalUTC+ICT)%24+24)%24;
 const bioHour=((arrivalUTC+originTz)%24+24)%24;
 const mode:ChronoMode = (bioHour<6||bioHour>=23) ? 'gentle' : ((bioHour>=6&&bioHour<9)||(bioHour>=19&&bioHour<23)) ? 'light' : 'high';
 return {mode,bioHour,localHour};
}

// Ước tính đồng hồ sinh học tại hạ cánh từ giờ khởi hành UTC.
// Dữ liệu mô phỏng: departureUtcHour là giờ UTC [0,24).
export function assessLanding(originTz:number,flyHours:number,departureUtcHour:number):Chrono{
 const normalizedDeparture=((departureUtcHour%24)+24)%24;
 const ICT=7;
 const arrivalUTC=normalizedDeparture+flyHours;
 const localHour=((arrivalUTC+ICT)%24+24)%24;
 const bioHour=((arrivalUTC+originTz)%24+24)%24;
 const mode:ChronoMode=(bioHour<6||bioHour>=23)?'gentle':((bioHour>=6&&bioHour<9)||(bioHour>=19&&bioHour<23))?'light':'high';
 return {mode,bioHour,localHour};
}
// Điểm thưởng/phạt cho điểm dừng theo mức năng lượng (energy) phù hợp trạng thái sinh học hiện tại.
export function energyBonus(mode:ChronoMode,energy:Energy):number{
 if(mode==='gentle')return energy===1?8:energy===2?1:-6;
 if(mode==='light')return energy===2?8:energy===1?3:1;
 return energy===3?8:energy===2?3:-4;
}
