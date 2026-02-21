import {fetchFeed} from './rss';
import {markFeedFetched,getNextFeedToFetch}from './lib/db/queries/feeds';
import {createPost}from './lib/db/queries/posts';
export async function scrapeFeeds() {
const feed=await getNextFeedToFetch();
if(!feed) return;
console.log(`fetching feed: ${feed.name} (${feed.url})`);
try{
const rss= await fetchFeed(feed.url);
for(const item of rss.items){
console.log(`- ${item.title}`);
await markFeedFetched(feed.id);
const publishedAt= item.pubDate? new Date(item.pubDate):undefined;
await createPost({
feedId:feed.id,
title:item.title,
url:item.link,
description:item.description,
publishedAt,});
console.log(`Saved post: ${item.title}`);
}
}catch(err){
console.error(`Error fetching feed ${feed.url}:`,err);
}
}
