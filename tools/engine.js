// loads the game's rules without a screen
const fs=require('fs'),path=require('path'),vm=require('vm');const dir=path.join(__dirname,'../src/game');
module.exports=(upto='05')=>{const files=fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&f.slice(0,2)<=upto).sort();let code=files.map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join('\n');
  code+='\nglobalThis.__G={ev:s=>eval(s)};})();';const ctx=vm.createContext({console,Math,Date,JSON});vm.runInContext(code,ctx,{filename:'claymash.js'});return ctx.__G.ev};
