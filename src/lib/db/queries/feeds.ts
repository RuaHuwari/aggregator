import {db} from "..";
import {feeds,users,feed_follows} from "../schema";
import {eq,sql} from "drizzle-orm";
export async function createFeed(name:string,url:string,id:number){
try{
const [result]= await db.insert(feeds).values({name:name,url:url,user_id:id}).returning();
return result;

}catch(err: any){
if(err.code==="23505"){
throw new Error("feed already exists");
}
throw err;
}
}
export async function createFeedFollow(url:string,id:number){
try{
const feed= await db.select({feedId:feeds.id}).from(feeds).where(eq(feeds.url,url));
const feedId=feed[0].feedId;
console.log(feedId);
console.log(1);
console.log(id);
const [result]=await db.insert(feed_follows).values({feed_id:feedId, user_id:id}).returning();
console.log(2);
const finalresult= await db.select({
followId:feed_follows.id,
feedName:feeds.name,
userName:users.name,
createdAt:feed_follows.createdAt,
updatedAt:feed_follows.updatedAt}).from(feed_follows).innerJoin(users,eq(feed_follows.user_id,users.id)).innerJoin(feeds,eq(feed_follows.feed_id,feeds.id));
return finalresult;
}catch (err){
throw new Error("Error following feed:",err.message);
}
}
export async function getFeeds(){
const result= await db.select({
feedName:feeds.name,
feedUrl:feeds.url,
userName:users.name}).from(feeds).innerJoin(users,eq(feeds.user_id,users.id));
return result;
}
export async function markFeedFetched(feed_id:string){
await db.update(feeds).set({lastFetchedAt:new Date(),
updatedAt: new Date(),
}).where({id:feed_id});
}
export async function getNextFeedToFetch(){
const feed=await db.select().from(feeds).orderBy(sql`last_fetched_at ASC NULLS FIRST`).limit(1);
return feed[0];
}
export async function getFeedFollowsForUser(username:string){
console.log(username);
const result= await db.select({
followId:feed_follows.id,
feedName:feeds.name,
userName:users.name,
createdAt: feed_follows.createdAt,
updatedAt: feed_follows.updatedAt}).from(feed_follows).innerJoin(users,eq(feed_follows.user_id,users.id)).innerJoin(feeds,eq(feed_follows.feed_id,feeds.id)).where(eq(users.name, username));
return result;
}
export async function unfollow(user_id:number, url:string) {
const feedIds=await db.select({id:feeds.id}).from(feeds).where(eq(feeds.url,url));
const result= await db.delete(feed_follows).where(
eq(feed_follows.user_id,user_id),
eq(feedIds[0].id,feed_follows.feed_id)
);
return result;
}
