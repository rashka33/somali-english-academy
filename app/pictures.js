// Vocabulary pictures. images/index.json maps an English word (lowercase) to its photo, images/aliases.json maps the
// phrase a word is first taught as ("clean bedroom") to that word. Both are built by tools/pictures_index.py.
// A word with a picture shows it in its card/row; a word without one renders exactly as before (no placeholder, no
// emoji substitute). Photos load lazily, and a photo that fails to load removes itself.
var PIC_REG=null,PIC_ALIAS={};
function picKey(t){return String(t==null?"":t).toLowerCase().replace(/[.,!?;:"]+$/,"").replace(/\s+/g," ").trim()}
function picSrc(t){if(!PIC_REG)return null;var k=picKey(t),p=PIC_REG[k]||(PIC_ALIAS[k]?PIC_REG[PIC_ALIAS[k]]:null);return p?"images/"+p:null}
function picImg(src,cls){return '<img class="vocab-pic'+(cls?" "+cls:"")+'" src="'+esc(src)+'" alt="" loading="lazy" decoding="async" onerror="this.remove()">'}
// The word's picture, or `fallback` (the HTML this slot showed before) when it has none. Until the registry has loaded,
// the fallback sits in an invisible marker (display:contents) that picUpgrade() swaps for the picture or unwraps.
function picOr(word,fallback,cls){
 fallback=fallback||"";var s=picSrc(word);
 if(s)return picImg(s,cls);
 if(PIC_REG)return fallback;
 return '<span class="pic-wait" data-pic-word="'+esc(word)+'" data-pic-cls="'+esc(cls||"")+'">'+fallback+'</span>';
}
function picUpgrade(){
 document.querySelectorAll(".pic-wait").forEach(function(m){
  var s=picSrc(m.dataset.picWord),host=m.parentNode;
  if(s){m.outerHTML=picImg(s,m.dataset.picCls);return}
  while(m.firstChild)host.insertBefore(m.firstChild,m);host.removeChild(m);
  // a wrapper that only existed to hold the marker (no picture, no fallback) goes too, so the layout is as before
  if(host&&host.classList&&host.classList.contains("pic-host")&&!host.childNodes.length)host.remove();
 });
}
(function(){
 function get(u){return fetch(u).then(function(r){return r.ok?r.json():{}}).catch(function(){return {}})}
 try{Promise.all([get("images/index.json"),get("images/aliases.json")]).then(function(a){PIC_REG=a[0]||{};PIC_ALIAS=a[1]||{};picUpgrade()})}
 catch(e){PIC_REG={}}
})();
