import {XMLParser} from "fast-xml-parser";
export type RSSItem={
title:string,
link: string,
description:string,
pupDate:string
}
export type RSSFeed={
title:string,
link:string,
description:string,
items:RSSItem[];
}
export async function fetchFeed(feedURL:string):Promise<RSSFeed>{
const response= await fetch(feedURL,{
headers:{
"User-Agent":"gator",
},
});
if(!response.ok){
throw new Error(`Feiled to fetch feed : ${response.statusText}`); 
}
const text=await response.text();
const parser=new XMLParser({
ignoreAttributes:false});
const parsed=parser.parse(text);
if(!parsed?.rss?.channel){
throw new Error("Invalid RSS feed: missing channel field");
}
const channel= parsed.rss.channel;
const {title,link,description}=channel;
if(!title ||!link || !description) {
throw new Error("Channel missing some of its fields");
}
let items :RSSItem[]=[];
if(channel.item){
const rawItems=Array.isArray(channel.item)?channel.item:[channel.item];
for(const item of rawItems){
const {title,link,description,pupDate}=item;
if(!title ||!link || !description |pupDate) {
continue;
}
items.push({title,link,description,pupDate});
}
}
return {title,link,description,items};
}

