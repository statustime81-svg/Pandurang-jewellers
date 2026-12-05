export function cleanSeoText(value:string,maxLength=300){return value.replace(/<[^>]*>/g," ").replace(/&nbsp;/gi," ").replace(/\s+/g," ").trim().slice(0,maxLength);}
export function titleWithBrand(value:string){return value.toLowerCase().includes("pandurang")?value:`${value} | PANDURANG Jewellers`;}
