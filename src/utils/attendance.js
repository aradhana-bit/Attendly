export const pct = subject => Number(subject?.total) > 0 ? Number(subject.present) / Number(subject.total) * 100 : 0;
export const fmtPct = value => Number(value).toFixed(2);
export const attendanceTone = (value,target,hasRecords=true) => !hasRecords ? "untracked" : value < 60 ? "danger" : value < target ? "warning" : value >= 95 ? "perfect" : "safe";
export const skips = subject => {
  const target = Number(subject?.target);
  const total = Number(subject?.total);
  const present = Number(subject?.present);
  if (!Number.isFinite(target) || target <= 0 || total <= 0) return 0;
  return Math.max(0,Math.floor(present/(target/100)-total+1e-9));
};
export const recovery = subject => {
  const target=Number(subject?.target),total=Number(subject?.total),present=Number(subject?.present);
  if (!Number.isFinite(target)||target<=0||target>100||total<0||present<0)return null;
  if(target===100)return present===total?0:null;
  return Math.max(0,Math.ceil((target*total/100-present)/(1-target/100)-1e-9));
};
export const isAtRisk = subject => Number(subject?.total)>0 && pct(subject)<Number(subject.target);
