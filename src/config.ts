import fs from "fs";
import os from "os";
import path from "path";
export type Config ={
dbUrl: string,
currentUserName?: string
};
export function getConfigFilePath():string {
const homeDir= os.homedir();
return path.join(homeDir,".gatorconfig.json");
};
export function writeConfig(cfg:Config):void{
const filePath= getConfigFilePath();
const jsonData={
db_url: cfg.dbUrl,
current_user_name: cfg.currentUserName,
};
fs.writeFileSync(filePath, JSON.stringify(jsonData,null,2),"utf-8");
}
export function validateConfig(rawConfig:any) :Config{
if(!rawConfig || typeof rawConfig !== "object"){
throw new Error("Invalid config: not an object");
}
if(typeof rawConfig.db_url !== "string"){
throw new Error("Invalid config: db_url must be a string");
}
if(
rawConfig.current_user_name !== undefined &&
typeof rawConfig.current_user_name !=="string"
){
throw new Error("Invalid config: current_user_name must be a string");
}
return{
dbUrl: rawConfig.db_url,
currentUserName: rawConfig.current_user_name,
};
}
export function readConfig():Config{
const filePath= getConfigFilePath();
if(!fs.existsSync(filePath)){
throw new Error("Config file does not exist");
}
const fileContents= fs.readFileSync(filePath,"utf-8");
const parsed= JSON.parse(fileContents);
return validateConfig(parsed);
};
export function setUser(userName:string):void{
const config = readConfig();
config.currentUserName=userName;
writeConfig(config);
};
