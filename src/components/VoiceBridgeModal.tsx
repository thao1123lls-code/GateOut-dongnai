import {useEffect,useRef,useState} from 'react';
import {useApp} from '../context/AppContext';
import {Mic} from 'lucide-react';
// Dữ liệu mô phỏng: cầu nối song ngữ dùng SpeechRecognition/speechSynthesis của trình duyệt,
// có fallback câu thoại mẫu khi không có micro hoặc môi trường quá ồn (hội trường demo).
const PHRASES:[string,string,string][]=[
 ['Xin chào, tôi muốn mua sản phẩm này.','Hello, I would like to buy this product.','안녕하세요, 이 제품을 사고 싶어요.'],
 ['Giá bao nhiêu ạ?','How much does it cost?','얼마예요?'],
 ['Sản phẩm này làm từ gì?','What is this product made from?','이 제품은 무엇으로 만들어졌나요?'],
 ['Tôi có thể thanh toán bằng thẻ không?','Can I pay by card?','카드로 결제할 수 있나요?'],
 ['Cảm ơn bạn rất nhiều!','Thank you very much!','정말 감사합니다!'],
 ['Hẹn gặp lại bạn lần sau!','See you again next time!','다음에 또 만나요!'],
];
type Side='vi'|'foreign';
function speak(text:string,bcp:string){
 if(!('speechSynthesis' in window))return;
 try{const u=new SpeechSynthesisUtterance(text);u.lang=bcp;speechSynthesis.cancel();speechSynthesis.speak(u);}catch{/* ignore */}
}
function similarity(a:string,b:string){
 const wa=new Set(a.toLowerCase().split(/\s+/)),wb=new Set(b.toLowerCase().split(/\s+/));
 let hit=0;wa.forEach(w=>{if(wb.has(w))hit++});
 return hit/Math.max(1,wb.size);
}
export function VoiceBridgeModal({onClose}:{onClose:()=>void}){
 const {lang,t}=useApp();
 const fIdx=lang==='kr'?2:1; // cột ngôn ngữ nước ngoài hiển thị: EN mặc định, KR nếu app đang ở tiếng Hàn
 const foreignBcp=fIdx===2?'ko-KR':'en-US';
 const [log,setLog]=useState<{side:Side;text:string}[]>([]);
 const supported=typeof window!=='undefined'&&(('webkitSpeechRecognition' in window)||('SpeechRecognition' in window));
 const recognitionRef=useRef<any>(null);
 const stopVoice=()=>{
  try{recognitionRef.current?.stop()}catch{/* Ignore a stopped recognizer. */}
  recognitionRef.current=null;
  if('speechSynthesis' in window)speechSynthesis.cancel();
 };
 useEffect(()=>()=>stopVoice(),[]);

 const sayPhrase=(side:Side,i:number)=>{
  const text=PHRASES[i][side==='vi'?0:fIdx];
  setLog(l=>[...l,{side,text}]);
  speak(text,side==='vi'?'vi-VN':foreignBcp);
 };
 const listen=(side:Side)=>{
  if(!supported)return;
  const SR:any=(window as any).webkitSpeechRecognition||(window as any).SpeechRecognition;
  const r=new SR();r.lang=side==='vi'?'vi-VN':foreignBcp;r.interimResults=false;
  recognitionRef.current=r;
  r.onresult=(e:any)=>{
   const heard=e.results[0][0].transcript as string;
   const col=side==='vi'?0:fIdx;
   let best=0,bestScore=-1;
   PHRASES.forEach((p,i)=>{const s=similarity(heard,p[col]);if(s>bestScore){bestScore=s;best=i}});
   setLog(l=>[...l,{side,text:heard}]);
   sayPhrase(side==='vi'?'foreign':'vi',best);
  };
 r.onend=()=>{if(recognitionRef.current===r)recognitionRef.current=null};
 r.onerror=()=>{if(recognitionRef.current===r)recognitionRef.current=null};
  try{r.start();}catch{recognitionRef.current=null}
 };

 const Panel=({side,rotate}:{side:Side;rotate?:boolean})=>(
  <div className={`flex-1 overflow-y-auto p-3 space-y-2 ${rotate?'rotate-180':''} ${side==='vi'?'bg-amber-50':'bg-sky-50'}`}>
   <p className="text-xs font-bold text-slate-500">{t(side==='vi'?'localSide':'visitorSide')}</p>
   <div className="flex flex-wrap gap-1">{PHRASES.map((p,i)=><button key={i} className="chip text-xs" onClick={()=>sayPhrase(side,i)}>{p[side==='vi'?0:fIdx]}</button>)}</div>
   <button className="btn text-xs flex items-center gap-2" disabled={!supported} onClick={()=>listen(side)}><Mic size={15} strokeWidth={1.75}/>{supported?t('listen'):t('micOff')}</button>
  </div>
 );
 return <div className="fixed inset-0 z-[3000] bg-black/80 flex items-center justify-center p-3" role="dialog" aria-label={t('voiceTitle')}>
  <div className="bg-white rounded-xl w-full max-w-md flex flex-col h-[560px] overflow-hidden border border-[#E5E4DF] shadow-[0_8px_24px_rgba(15,23,42,0.08)]">
   <div className="px-3 py-1 bg-slate-100 text-[11px] text-slate-500 text-center">Dữ liệu mô phỏng · Dịch mẫu cục bộ</div>
   <Panel side="foreign" rotate/>
   <div className="h-28 overflow-y-auto border-y px-3 py-1 text-xs space-y-1 bg-slate-50">
    {log.length===0&&<p className="text-slate-400">{t('voiceTitle')}</p>}
    {log.map((l,i)=><p key={i} className={l.side==='vi'?'text-amber-700':'text-sky-700'}><b>{l.side==='vi'?'VI':fIdx===2?'KR':'EN'}:</b> {l.text}</p>)}
   </div>
   <Panel side="vi"/>
   <button className="btn !rounded-none" onClick={()=>{stopVoice();onClose()}}>{t('close')}</button>
  </div>
 </div>;
}
