(() => {
 const modules=window.__sourceModules, cache={};
 function resolve(from, name){
  if (!name.startsWith('.')) return name;
  const parts=from.split('/'); parts.pop(); for(const s of name.split('/')){if(s==='..')parts.pop();else if(s!=='.')parts.push(s)}
  const k=parts.join('/');return modules[k]?k:modules[k+'.ts']?k+'.ts':k;
 }
 function load(key){
  if (key in window.__deps) return window.__deps[key];
  if (/\.css$/.test(key)) return {};
  if(cache[key])return cache[key].exports;
  if(!modules[key]) throw new Error('Missing module '+key);
  const {code,template}=modules[key],mod=cache[key]={exports:{}};
  new Function('require','module','exports',code)(name=>load(resolve(key,name)),mod,mod.exports);
  if(template){
   const render=Vue.compile(template,{hoistStatic:false,cacheHandlers:false});
   mod.exports.default.render=new Function('_Vue','return ('+render.toString()+')')(window.__deps.vue);
  }
  return mod.exports;
 }
 window.__load=load;
 load('main.ts');
})();
