import {db} from "..";
import {posts,Post,feeds} from "../schema";
import {eq,desc} from "drizzle-orm";
export async function createPost(post:{
feedId:number;
title:string;
url:string;
description?:string;
publishedAt?:Date;
}){
const existing = await db.select().from(posts).where(eq(post.url,posts.url));
if(existing>0)return null;
const [newPost]=await db.insert(posts).values({
feed_id:post.feedId,
title:post.title,
url:post.url,
description: post.description,
publishedAt:post.publishedAt,
}).onConflictDoNothing({target:posts.url}).returning();
return newPost;
};
export async function getPostsForUser(userId:number,limit=2){
const results= await db.select({
postId:posts.id,
feedName: feeds.name,
title:posts.title,
utl:posts.url,
description:posts.description,
publishedAt:posts.publishedAt,
}).from(posts).innerJoin(feeds, eq(posts.feed_id,feeds.id)).where(eq(feeds.user_id,userId)).orderBy(desc(posts.publishedAt)).limit(limit);
return results;
}
