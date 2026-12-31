import type {AppLang} from '../lib/i18n';
import type {Stop} from '../data/mockData';
import {tx} from '../lib/i18n';
const local=(l:AppLang,s:Stop[])=>s.length?tx(l,['Hợp sở thích của bạn: ','Matched to your interests: ','관심사 맞춤: '])+s.map(x=>tx(l,x.name)).join(', '):'';
export async function suggest(l:AppLang,s:Stop[]):Promise<string>{
 // Gợi ý demo chạy cục bộ để không đưa API key hoặc dữ liệu nhạy cảm ra browser.
 return local(l,s);
}
