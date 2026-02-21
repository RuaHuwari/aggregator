import {pgTable, timestamp, uuid, text,unique} from "drizzle-orm/pg-core";
import {sql} from "drizzle-orm";
export const users= pgTable("users",{
id: uuid("id").primaryKey().defaultRandom().notNull(),
createdAt: timestamp("created_at").notNull().defaultNow(),
updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(()=>new Date()),
name: text("name").notNull().unique(),
});
export const feeds= pgTable("feeds",{
id: uuid("id").primaryKey().defaultRandom().notNull(),
createdAt: timestamp("created_at").notNull().defaultNow(),
updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(()=>new Date()),
name: text("name").notNull().unique(),
url:text("url").notNull().unique(),
lastFetchedAt:timestamp("last_fetched_at"),
user_id: uuid("user_id").notNull().references(()=>users.id,{ onDelete:"cascade",onUpdate:"cascade",}),
});
export const feed_follows= pgTable("feed_follows",{
id: uuid("id").primaryKey().defaultRandom().notNull(),
createdAt: timestamp("created_at").notNull().defaultNow(),
updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(()=>new Date()),
user_id: uuid("user_id").notNull().references(()=>users.id,{ onDelete:"cascade",onUpdate:"cascade",}),
feed_id: uuid("feed_id").notNull().references(()=>feeds.id,{onDelete:"cascade",onUpdate:"cascade"}),
},(table)=>{
return [unique('users_feeds_unique').on(table.user_id,table.feed_id)];
});
export const posts=pgTable("posts",{
id:uuid("id").primaryKey().defaultRandom().notNull(),
createdAt: timestamp("created_at").notNull().defaultNow(),
updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(()=>new Date()),
title: text("title"),
url:text("url").notNull().unique(),
description:text("description"),
publishedAt: timestamp("published_at"),
feed_id: uuid("feed_id").notNull().references(()=>feeds.id,{onDelete:"cascade",onUpdate:"cascade"}),
});
export type Feed= typeof feeds.$inferSelect;
export type users= typeof users.$inferSelect;
export type Post= typeof posts.$inferSelect;
