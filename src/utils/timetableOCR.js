const weekdays=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const dayPattern=/\b(mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b/i;
const rangePattern=/(\d{1,2}(?::\d{2}|\.\d{2})?\s*(?:AM|PM)?)\s*(?:-|–|—|to)\s*(\d{1,2}(?::\d{2}|\.\d{2})?\s*(?:AM|PM)?)/i;
const center=line=>line?.bbox?{x:(line.bbox.x0+line.bbox.x1)/2,y:(line.bbox.y0+line.bbox.y1)/2}:{x:0,y:0};
const dayFrom=text=>{
  const match=String(text||"").match(dayPattern);
  if(!match)return null;
  const key=match[1].slice(0,3).toLowerCase();
  return weekdays.find(day=>day.slice(0,3).toLowerCase()===key)||null;
};
const toMinutes=(value,inheritedMeridiem="")=>{
  let raw=String(value).toUpperCase().replace(/\s/g,"").replace(".",":");
  const suffix=(raw.match(/AM|PM/)||[])[0]||inheritedMeridiem;
  raw=raw.replace(/AM|PM/,"");
  let [hour,minute="00"]=raw.split(":").map(Number);
  if(suffix==="PM"&&hour!==12)hour+=12;
  if(suffix==="AM"&&hour===12)hour=0;
  if(hour>23||minute>59)return null;
  return hour*60+minute;
};
const toClock=minutes=>String(Math.floor(minutes/60)).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0");
const timeRange=text=>{
  const match=String(text||"").match(rangePattern);
  if(!match)return null;
  const suffix=(match[2].match(/AM|PM/i)||match[1].match(/AM|PM/i)||[])[0]?.toUpperCase()||"";
  const start=toMinutes(match[1],suffix),end=toMinutes(match[2],suffix);
  return start!==null&&end!==null&&end>start?{start:toClock(start),end:toClock(end)}:null;
};
export function parseTimetableOCR(data,subjects){
  const source=Array.isArray(data?.lines)&&data.lines.length?data.lines.map(line=>({...line,text:String(line.text||"").trim()})).filter(line=>line.text):String(data?.text||"").split(/\r?\n/).map(text=>({text:text.trim(),bbox:null})).filter(line=>line.text);
  const headers=source.map(line=>({line,day:dayFrom(line.text),...center(line)})).filter(item=>item.day&&item.line.bbox);
  const times=source.map(line=>({line,range:timeRange(line.text),...center(line)})).filter(item=>item.range&&item.line.bbox);
  const found=[];
  for(const line of source){
    const subject=subjects.find(item=>line.text.toLowerCase().includes(item.name.toLowerCase()));
    if(!subject)continue;
    const pos=center(line);
    const directDay=dayFrom(line.text);
    const header=headers.length?headers.reduce((best,item)=>Math.abs(item.x-pos.x)<Math.abs(best.x-pos.x)?item:best):null;
    const day=directDay||(header&&Math.abs(header.x-pos.x)<Math.max(90,(line.bbox?.x1||0)*.35)?header.day:null);
    const directTime=timeRange(line.text);
    const nearestTime=times.length?times.reduce((best,item)=>Math.abs(item.y-pos.y)<Math.abs(best.y-pos.y)?item:best):null;
    const range=directTime||(nearestTime&&Math.abs(nearestTime.y-pos.y)<90?nearestTime.range:null);
    if(day&&range)found.push({id:Date.now()+found.length,day,subject:subject.name,start:range.start,end:range.end,room:""});
  }
  return found.filter((item,index)=>found.findIndex(other=>other.day===item.day&&other.subject===item.subject&&other.start===item.start&&other.end===item.end)===index);
}
