export type ReportRange={start:string;end:string};
export function presetRange(days:number,now=new Date()):ReportRange{const end=new Date(now);const start=new Date(now);start.setDate(start.getDate()-days+1);return{start:start.toISOString().slice(0,10),end:end.toISOString().slice(0,10)};}
export function formatReportDate(value:string,options:Intl.DateTimeFormatOptions={month:"short",day:"numeric"}){return new Date(value+"T00:00:00").toLocaleDateString("en-IN",options);}
