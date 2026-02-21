export function parseDuration(durationSTR:string):number{
const regex= /^(\d+)(ms|s|m|h)$/;
const match= durationSTR.match(regex);
if(!match) throw new Error("Invalid duration string");
const value =parseInt(match[1],10);
const unit=match[2];
switch(unit){
case "ms":return value;
case"s": return value*1000;
case "m": return value*60*1000;
case"h":return value*60*60*1000;
default: throw new Error("Unknown duration unit");
}
}
