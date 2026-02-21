import {setUser,readConfig} from "./config";
import {createUser, getUserByName,deleteUsers,getUsers} from "./lib/db/queries/users";
import {createFeed,getFeeds,createFeedFollow,getFeedFollowsForUser,unfollow} from "./lib/db/queries/feeds";
import {scrapeFeeds} from './scrapeFeeds';
import {parseDuration} from './parseDuration';
import {fetchFeed} from "./rss";
import {users,Post} from "./lib/db/schema";
import {db} from "./lib/db";
import {eq} from "drizzle-orm";
import {getPostsForUser} from './lib/db/queries/posts';
export type UserCommandHandler=(cmdName:string,user:users,...args:string[])=>Promise<void>;

export type commandHandler= (cmdName: string, ...args:string[]) =>Promise<void>;
export const middlewareLoggedIn=(handler:UserCommandHandler):commandHandler=>{
return async (cmdName:string,...args:string[])=>{
const config= readConfig();
const currentUserName= config.currentUserName;
if(!currentUserName){
console.log("No user is currently logged in, please log in first.");
return;
}
if(!db.query || !db.query.users){
console.log("Database users table not found!");
return;
}
const user= await db.select().from(users).where(eq(users.name,currentUserName));
console.log(2);
if(!user){
console.log("You must be logged in to run this command");
return;
}
await handler(cmdName, user[0].id, ...args);
};
};
export async function handlerLogin(cmdName:string, ...args: string[]):Promise<void>{
if(args.length===0){
throw new Error(`The ${cmdName} command requires a username`);
}
const username=args[0];
const user= await getUserByName(username);
if(!user){
throw new Error("User does not exist");
}
setUser(username);
console.log(`User set to "${username}"`);
}
export async function handleDelete ():Promise<void>{
try{
const res=await deleteUsers();
console.log("deleted successfuly");
}catch (err:any){
throw new Error("can not delete database");
}
}
export async function handleRegister(cmdName:string, ...args:string[]):Promise<void>{
if(args.length===0){
throw new Error(`The ${cmdName} command requires a username`); 
}
const username=args[0];
const user=await createUser(username);
setUser(username);
console.log(`User ${username} was created, here is his data`);
console.log(user);
}
export async function handleUsers():Promise<void>{
const users=await getUsers();
const config=readConfig();
for(const user of users){
if(user.name === config.currentUserName) {
console.log(`* ${user.name} (current)`);}
else{
console.log(`* ${user.name}`);
}
}
}
export async function handleAgg(cmdName:string, timeBetweenRequests:string):Promise<void>{
const intervalMS=parseDuration(timeBetweenRequests);
console.log(`Collecting feeds every ${timeBetweenRequests}...`);
scrapeFeeds().catch(err=>console.error("Error:",err));
const interval=setInterval(()=>{
scrapeFeeds().catch(err=>console.log("Error:",err));
},intervalMS);
await new Promise<void>((resolve)=>{
process.on("SIGNIN",()=>{
console.log("Shutting fown feed aggregator...");
clearInterval(interval);
resolve();
});
});
}
export async function handleGetFeed(){
const feeds= await getFeeds();
if(!feeds){
console.log("no feeds found");
}
for(const feed of feeds){
console.log("------------");
console.log("Feed:",feed.feedName);
console.log("URL:",feed.feedUrl);
console.log("Created by:",feed.userName);
}
}
export async function handleAddFeed(cmdName:string,...args:string[]){
if(args.length===0){
throw new Error(`command ${cmdName} requires name and url`);
}
const user= args[0];
const name = args[1];
const url=args[2];
if(!name || !url){
throw new Error("Both name and url are requires");
}
const feed= await createFeed(name,url,user);
const follow= await createFeedFollow(url,user);
console.log(follow);
}
export async function handleFollow(cmdName:string, ...args:string[]){
if(args.length===0){
throw new Error(`Command ${cmdName} requires a URL`);
}
const id=args[0];
const url= args[1];
const follow=await createFeedFollow(url,id);
console.log(follow);
}
export async function handleUnfollow(cmdName:string, ...args:string[]){
if(args.length===0) throw new Error(`Commane ${cmdName} requires a url`);
const id=args[0];
const url=args[1];
const unfollowing=await unfollow(id,url);
}
export async function handleFollowing(){
const config=readConfig();
const following= await getFeedFollowsForUser(config.currentUserName);
console.log(following);
}
export async function handleBrowse(cmdName:string, id:number, limitStr?:string){
const limit= limitStr ? parseInt(limitStr,10):2;
const posts=await getPostsForUser(id,limit);
if(posts.length===0){
console.log("No posts found");
return;
}
for (const post of posts){
console.log(`Feed: ${post.feedName}`);
console.log(`Title: ${post.title}`);
console.log(`URL: ${post.url}`);
if(post.description)console.log(`description: ${post.description}`);
if(post.publishedAt)console.log(`Published at: ${post.publishedAt}`);
console.log("-------");
}
}
export type CommandsRegistry= Record<string, CommandHandler>;
export  function registerCommand( registry: CommandsRegistry, cmdName: string, handler: CommandHandler){
registry[cmdName]=handler;
}
export async function runCommand(registry: CommandRegistry, cmdName:string, ...args: string[]):Promise<void>{
const handler= registry[cmdName];
if(!handler){
throw new Error(`Unknown command: ${cmdName}`);
}
await handler(cmdName,...args);
}


