import {db} from "..";
import {users} from "../schema";
import {eq} from "drizzle-orm";
export async function createUser(name:string){
try{
const [result]= await db.insert(users).values({name}).returning();
return result;

}catch(err: any){
if(err.code==="23505"){
throw new Error("User already exists");
}
throw err;
}
}
export async function getUserByName(name:string){
const [result]= await db.select().from(users).where(eq(users.name,name));
return result;
}
export async function deleteUsers(){
const [result]= await db.delete(users);
return result;
}
export async function getUsers(){
const result=await db.select().from(users);
return result;
}
