import {setUser, readConfig} from "./config";
import type {commandRegistry} from "./cli";
import {registerCommand,runCommand,handlerLogin,handleRegister,handleDelete,handleUsers,handleAgg,handleAddFeed,handleGetFeed,handleFollow,handleFollowing,middlewareLoggedIn,handleUnfollow,handleBrowse} from "./cli";
async function main() {
const [,, ...cliArgs]=process.argv;
if(cliArgs.length===0){
console.log("Error: Not enough arguments provided.");
process.exit(1);
}
const [cmdName, ...args]=cliArgs;
const registry:CommandRegistry={};
registerCommand(registry,"login",handlerLogin);
registerCommand(registry,"register",handleRegister);
registerCommand(registry,"reset",handleDelete);
registerCommand(registry,"users",handleUsers);
registerCommand(registry,"agg",handleAgg);
registerCommand(registry,"addfeed",middlewareLoggedIn(handleAddFeed));
registerCommand(registry,"feeds",handleGetFeed);
registerCommand(registry,"follow",middlewareLoggedIn(handleFollow));
registerCommand(registry,"following",handleFollowing);
registerCommand(registry,"unfollow",middlewareLoggedIn(handleUnfollow));
registerCommand(registry,"browse",middlewareLoggedIn(handleBrowse));
try{
await runCommand(registry, cmdName, ...args);
process.exit(0);
}catch(err:any){
console.log("Error:",err.message);
process.exit(1);
}

}

main().catch(console.error);;
