/* Web of Origins Atlas. Needs vis-network 9.1.9 (standalone build) loaded first, and atlas.html in the page.
   Split out of atlas/original/index.html; the differences are listed in atlas/README.md. */
(function(){
'use strict';
var BAND=210, W=2600, RAIL=-300, PADX=-640;
var TIERS=[
 {k:'Item',n:'Product',p:'Products',z:'surface',v:'--node-product',shape:'dot',mk:'circle',s:8},
 {k:'Composition',n:'Ingredient',p:'Ingredients',z:'surface',v:'--node-ingredient',shape:'hexagon',mk:'hexagon',s:6},
 {k:'Source',n:'Source',p:'Sources',z:'origin',v:'--node-source',shape:'square',mk:'square',s:5},
 {k:'rawMaterial',n:'Raw material',p:'Raw materials',z:'origin',v:'--node-source',shape:'square',mk:'square',s:6},
 {k:'Industry',n:'Industry',p:'Industries',z:'origin',v:'--node-industry',shape:'triangleDown',mk:'triangle-down',s:6},
 {k:'Concern',n:'Concern',p:'Concerns',z:'footprint',v:'--node-concern',shape:'diamond',mk:'diamond',s:7},
 {k:'Consequence',n:'Consequence',p:'Consequences',z:'footprint',v:'--node-consequence',shape:'diamond',mk:'diamond',s:6},
 {k:'Impact',n:'Impact',p:'Impacts',z:'footprint',v:'--node-impact',shape:'diamond',mk:'diamond',s:5}];
var LV={};TIERS.forEach(function(t,i){LV[t.k]=i;});
var COUNTRY={n:'Country',p:'Countries',v:'--node-country',shape:'square',mk:'square'};
var KIND={iCountry:'market',icCountry:'industry',smCountry:'origin'};
var KINDH={market:'As a market for products',industry:'In industries',origin:'For sources and raw materials'};
var $=function(s){return document.querySelector(s);};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
function cssv(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
function hexA(h,a){var m=/^#([0-9a-f]{6})$/i.exec(h);if(!m)return h;var n=parseInt(m[1],16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')';}

/* csv */
function parse(t){var rows=[],r=[],f='',q=false,i,c;
 for(i=0;i<t.length;i++){c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}
  else if(c==='"')q=true;else if(c===';'){r.push(f);f='';}
  else if(c==='\n'){r.push(f.replace(/\r$/,''));rows.push(r);r=[];f='';}
  else f+=c;}
 if(f||r.length){r.push(f);rows.push(r);}
 var h=rows.shift().map(function(s){return s.replace(/^﻿/,'');});
 return rows.filter(function(x){return x.length>1;}).map(function(x){var o={};h.forEach(function(k,j){o[k]=x[j]||'';});return o;});}
function splitRefs(s){var m=s.match(/\s*\(([\d,\s~–-]*)\)\s*$/);return m?{text:s.slice(0,m.index).trim(),refs:m[1].split(',').map(function(x){return x.trim();}).filter(Boolean)}:{text:s.trim(),refs:[]};}

/* state */
var N=[],E=[],byId={},out={},inn={},sameOut={},sameIn={},ctyE={},nodesDS,edgesDS,network;
var lit=null,litE=null,litTitle='',onlyRoute=false,showCty=false,showSame=true,showSus=false,selId=null,groupIds=null;
var lastKey='',aliasId={};

function tierOf(n){return n.type==='Country'?COUNTRY:TIERS[LV[n.type]];}
function colorOf(n){return cssv(tierOf(n).v);}

function build(nodes,edges){
 var cmap={},idMap={};aliasId=idMap;
 nodes.forEach(function(r){
  if(/Country$/.test(r.type)){
   var cid='c:'+r.label;idMap[r.id]={id:cid,kind:KIND[r.type]};
   if(!cmap[cid]){cmap[cid]={id:cid,label:r.label,type:'Country',desc:r.label,refs:[],sust:'',flag:''};N.push(cmap[cid]);byId[cid]=cmap[cid];}
   if(!cmap[cid].flag&&r.image)cmap[cid].flag=/^(https?:)?\//.test(r.image)?r.image:'/'+r.image;
  }else{
   var d=splitRefs(r.title||'');
   var n={id:r.id,label:r.label,type:r.type,desc:d.text,refs:d.refs,sust:r.is_sustainable};
   N.push(n);byId[n.id]=n;idMap[r.id]={id:r.id};
  }});
 N.forEach(function(n){out[n.id]=[];inn[n.id]=[];sameOut[n.id]=[];sameIn[n.id]=[];ctyE[n.id]=[];});
 edges.forEach(function(r,i){
  var a=idMap[r.from_node],b=idMap[r.to_node];if(!a||!b)return;
  var d=splitRefs(r.title||'');
  var e={id:'e'+i,from:a.id,to:b.id,label:r.label,desc:d.text,refs:d.refs,same:r.is_same_level==='1',kind:null};
  if(byId[a.id].type==='Country'){e.kind='cty';e.role=a.kind;e.cty=a.id;e.other=b.id;ctyE[a.id].push(e);ctyE[b.id].push(e);}
  else if(e.same){sameOut[e.from].push(e);sameIn[e.to].push(e);}
  else{out[e.from].push(e);inn[e.to].push(e);}
  E.push(e);});
 /* flags */
 N.forEach(function(n){
  n.deg=out[n.id].length+inn[n.id].length+sameOut[n.id].length+sameIn[n.id].length+ctyE[n.id].length;
  n.hasConcern=n.type==='Industry'&&out[n.id].some(function(e){return byId[e.to].type==='Concern';});
  n.orphan=n.deg===0;
  n.hollow=n.orphan||(n.type!=='Country'&&((LV[n.type]>0&&inn[n.id].length===0)||(LV[n.type]<TIERS.length-1&&out[n.id].length===0)));});
}

function layout(){
 var L=TIERS.map(function(){return [];});
 N.forEach(function(n){if(n.type!=='Country')L[LV[n.type]].push(n);});
 L.forEach(function(a){a.sort(function(x,y){return x.label.localeCompare(y.label);});});
 var pos={};
 function setPos(){L.forEach(function(a){var m=a.length;a.forEach(function(n,i){pos[n.id]=m>1?i/(m-1):.5;});});}
 setPos();
 function mean(list,pick){var s=0;list.forEach(function(e){s+=pos[pick(e)];});return s/list.length;}
 function sweep(l,dir){
  L[l].forEach(function(n){
   var es=dir<0?inn[n.id].concat(sameIn[n.id].filter(function(){return false;})):out[n.id];
   n._k=es.length?mean(es,function(e){return dir<0?e.from:e.to;}):null;});
  var keep=L[l].filter(function(n){return n._k!==null;}),rest=L[l].filter(function(n){return n._k===null;});
  keep.sort(function(a,b){return a._k-b._k;});
  /* nodes with no neighbor on this side keep the old relative slot */
  L[l]=keep.concat(rest);
  var m=L[l].length;L[l].forEach(function(n,i){pos[n.id]=m>1?i/(m-1):.5;});}
 for(var it=0;it<8;it++){for(var l=1;l<L.length;l++)sweep(l,-1);for(l=L.length-2;l>=0;l--)sweep(l,1);}
 /* orphans to the far right of their tier */
 L.forEach(function(a,l){var linked=a.filter(function(n){return !n.orphan;}),lone=a.filter(function(n){return n.orphan;});L[l]=linked.concat(lone);});
 L.forEach(function(a,l){var m=a.length,st=W/Math.max(m,1);a.forEach(function(n,i){n.x=Math.round(st*(i+.5));n.y=Math.round(l*BAND+((i%3)-1)*20);});});
 /* countries on the left rail, ordered by the average height of what they link to */
 var C=N.filter(function(n){return n.type==='Country';});
 C.forEach(function(c){var s=0,k=0;ctyE[c.id].forEach(function(e){var o=byId[e.other];s+=LV[o.type];k++;});c._k=k?s/k:99;});
 C.sort(function(a,b){return a._k-b._k||a.label.localeCompare(b.label);});
 C.forEach(function(c,i){c.x=RAIL;c.y=Math.round(i*(7*BAND+40)/(C.length-1)-20);});
}

/* style */
function fontSize(){var s=network?network.getScale():.4;return Math.max(11,Math.min(34,12.5/s));}
function flowSize(){var s=network?network.getScale():.4,k=Math.min(1,Math.max(0,(.9-s)/.55));return Math.max(11,(12.5+3.5*k)/s);}
/* +0.4 per connection up to 30, then +0.07 each, capped at +18 (about 115 connections) */
function degSize(d){return Math.min(18,d<=30?d*.4:12+(d-30)*.07);}
/* crowded rows: keep a label only where it fits beside the ones already placed (selected node, then flow names by most connected, then same-level related names) */
var fitLab=null,mctx=null;
function textW(t,px){if(!mctx)mctx=document.createElement('canvas').getContext('2d');mctx.font=px+"px 'IBM Plex Sans',sans-serif";return mctx.measureText(t).width;}
function fitLabels(){fitLab=null;if(!lit||!network)return;
 var s=network.getScale(),px=flowSize()*s,pr=fontSize()*.9*s,rows={};fitLab=new Set();
 lit.forEach(function(st,id){if(id===selId){fitLab.add(id);}if(st==='cty'||byId[id].type==='Country')return;(rows[byId[id].type]=rows[byId[id].type]||[]).push(byId[id]);});
 Object.keys(rows).forEach(function(k){var box=[];
  rows[k].sort(function(a,b){return (b.id===selId)-(a.id===selId)||(lit.get(a.id)==='rel')-(lit.get(b.id)==='rel')||b.deg-a.deg||a.label.localeCompare(b.label);}).forEach(function(n){
   var q=lit.get(n.id)==='rel'?pr:px,w=textW(n.label,q)/2+5,cx=n.x*s,cy=n.y*s;
   if(box.every(function(b){return Math.abs(b.x-cx)>=b.w+w||Math.abs(b.y-cy)>=px*1.6;})){box.push({x:cx,y:cy,w:w});fitLab.add(n.id);}});});}
function nodeStyle(n){
 var t=tierOf(n),c=(n.sust==='1'?cssv('--node-sustainable'):colorOf(n)),stage=cssv('--stage'),fg=cssv('--ink'),state=lit?lit.get(n.id):null;
 var scale=network?network.getScale():.4;
 var base=n.type==='Country'?3.5:(t.s+degSize(n.deg||0));
 var hollow=n.hollow;
 var op=1;if(lit){op=state?(state==='rel'?.65:1):(n.type==='Country'?.05:.09);}
 var fl=state==='self'||state==='up'||state==='down'||state==='rel',showLab=lit?(!!state&&(!fl||!fitLab||fitLab.has(n.id))):(n.type==='Country'?scale>=.5:scale>=.75);
 var border=c,bw=hollow?2:1;
 if(showSus&&n.sust==='1'){border=cssv('--accent');bw=4;}
 return {id:n.id,size:state==='self'?base+4:base,opacity:op,hidden:!!(onlyRoute&&lit&&!state),
  borderWidth:bw,borderWidthSelected:bw,
  color:{background:hollow?stage:c,border:border,highlight:{background:hollow?stage:c,border:border},hover:{background:hollow?stage:c,border:fg}},
  shapeProperties:hollow?{borderDashes:[3,2]}:{borderDashes:false},
  font:{size:showLab?(state==='rel'?fontSize()*.9:(state==='self'||state==='up'||state==='down')?flowSize():fontSize()):0,color:state==='rel'?cssv('--ink-muted'):fg,face:'IBM Plex Sans, system-ui, sans-serif',strokeWidth:4,strokeColor:stage}};
}
function edgeStyle(e){
 var on=lit&&litE.has(e.id),c,op,w=.7,hidden=false,dashes=false;
 var to=byId[e.kind==='cty'?e.other:e.to];
 if(e.kind==='cty'){c=cssv('--node-country');op=on?.8:.1;w=on?1.2:.5;hidden=!(showCty||on);}
 else if(e.same){c=cssv('--edge');op=on?.85:.14;w=on?1.4:.6;dashes=true;hidden=!(showSame||on);}
 else{c=on?colorOf(to):cssv('--edge');op=lit?(on?.95:.03):.2;w=on?2:.6;}
 if(onlyRoute&&lit&&!on)hidden=true;
 return {id:e.id,hidden:hidden,dashes:dashes,width:w,color:{color:c,opacity:op,inherit:false},
  arrows:{to:{enabled:!!on&&e.kind!=='cty',scaleFactor:.45}}};
}
function render(){
 if(!nodesDS)return;
 fitLabels();
 nodesDS.update(N.map(nodeStyle));
 edgesDS.update(E.map(edgeStyle));
   network.redraw();
 railFlow();
}

/* selection */
function routeOf(id){
 var m=new Map(),le=new Set(),st,x;
 m.set(id,'self');
 st=[id];while(st.length){x=st.pop();inn[x].forEach(function(e){le.add(e.id);if(!m.has(e.from)){m.set(e.from,'up');st.push(e.from);}});}
 st=[id];while(st.length){x=st.pop();out[x].forEach(function(e){le.add(e.id);if(!m.has(e.to)){m.set(e.to,'down');st.push(e.to);}});}
 var core=Array.from(m.keys());
 core.forEach(function(k){sameOut[k].forEach(function(e){le.add(e.id);if(!m.has(e.to))m.set(e.to,'rel');});});
 sameIn[id].forEach(function(e){le.add(e.id);if(!m.has(e.from))m.set(e.from,'rel');});
 core.forEach(function(k){ctyE[k].forEach(function(e){le.add(e.id);if(!m.has(e.cty))m.set(e.cty,'cty');});});
 return {m:m,le:le};
}
var hist=[],hi=-1;
function go(d){var j=hi+d;if(j<0||j>=hist.length)return;hi=j;select(hist[j],true);}
function navHtml(){var p=hist[hi-1],f=hist[hi+1],h='<span class="hn">';
 if(p&&byId[p])h+='<button type="button" class="woo-btn woo-btn-sm woo-btn-tertiary hb" id="aBack" title="Back to '+esc(byId[p].label)+'">'+icon('back',16)+'<span class="woo-sr">Back to </span><span class="hl">'+esc(byId[p].label)+'</span></button>';
 if(f&&byId[f])h+='<button type="button" class="woo-btn woo-btn-sm woo-btn-tertiary hb" id="aFwd" title="Forward to '+esc(byId[f].label)+'"><span class="woo-sr">Forward to </span><span class="hl">'+esc(byId[f].label)+'</span>'+icon('fwd',16)+'</button>';
 return h+'</span>';}
function select(id,nav){
 var n=byId[id];if(!n)return;
 if(!nav&&hist[hi]!==id){hist=hist.slice(0,hi+1);hist.push(id);if(hist.length>50)hist.shift();hi=hist.length-1;}
 selId=id;groupIds=null;openPanel();hideHint();syncSearch(n);
 if(n.type==='Country'){
  var m=new Map(),le=new Set();m.set(id,'self');
  ctyE[id].forEach(function(e){le.add(e.id);m.set(e.other,'down');});
  lit=m;litE=le;
 }else{var r=routeOf(id);lit=r.m;litE=r.le;}
 render();showNode(n);
 if(network){var ids=Array.from(lit.keys()).filter(function(k){return lit.get(k)!=='cty'||n.type==='Country';});
  network.once('animationFinished',render);network.fit({nodes:ids,animation:{duration:600,easingFunction:'easeInOutQuad'}});}
 try{network.selectNodes([id],false);}catch(e){}
}
function selectGroup(title,ids,note){
 selId=null;groupIds=ids;openPanel();hideHint();lit=new Map();litE=new Set();ids.forEach(function(i){lit.set(i,'self');});
 render();showGroup(title,ids,note);
 network.once('animationFinished',render);network.fit({nodes:ids,animation:{duration:600,easingFunction:'easeInOutQuad'}});
}
function clearSel(){syncSearch(null);hist=[];hi=-1;selId=null;groupIds=null;lit=null;litE=null;try{network.unselectAll();}catch(e){}render();showEmpty();}

/* dossier */
function flagCode(n){var u=n.flag||'',m=u.match(/flagsapi\.com\/([A-Za-z]{2})\//)||u.match(/\/([A-Za-z]{2})_flag\./);return m?m[1].toUpperCase():'';}
function emojiFlag(c){return String.fromCodePoint.apply(null,c.split('').map(function(x){return 127397+x.charCodeAt(0);}));}
/* flag from the image column of nodes.csv; falls back to an emoji flag if the image cannot load */
function flagHtml(n){var c=flagCode(n);if(!n.flag&&!c)return '';
 return n.flag?'<img class="flag" src="'+esc(n.flag)+'" alt="" width="20" height="15" data-code="'+esc(c)+'">':'<span class="flag em" aria-hidden="true">'+(c?emojiFlag(c):'')+'</span>';}
/* EntryMarker from the design system: shape carries the tier, color reinforces it */
function marker(shape,v,size,hollow,sus){size=size||12;var r=size/2,sw=hollow?1.5:0,i=sw/2,c='var('+(sus?'--node-sustainable':v)+')',st='fill:'+(hollow?'var(--stage)':c)+';stroke:'+c+';stroke-width:'+sw+(hollow?';stroke-dasharray:3 2':''),el;
 if(shape==='circle')el='<circle cx="'+r+'" cy="'+r+'" r="'+(r-i)+'" style="'+st+'"/>';
 else if(shape==='square')el='<rect x="'+(i+size*.08)+'" y="'+(i+size*.08)+'" width="'+(size*.84-sw)+'" height="'+(size*.84-sw)+'" style="'+st+'"/>';
 else if(shape==='hexagon'){var q=r-i,a=q/2,b=q*.866;el='<path d="M'+(size-i)+' '+r+'L'+(r+a)+' '+(r+b)+'L'+(r-a)+' '+(r+b)+'L'+i+' '+r+'L'+(r-a)+' '+(r-b)+'L'+(r+a)+' '+(r-b)+'Z" style="'+st+'"/>';}
 else if(shape==='triangle-down')el='<path d="M'+i+' '+(i+size*.1)+'L'+(size-i)+' '+(i+size*.1)+'L'+r+' '+(size-i)+'Z" style="'+st+'"/>';
 else el='<path d="M'+r+' '+i+'L'+(size-i)+' '+r+'L'+r+' '+(size-i)+'L'+i+' '+r+'Z" style="'+st+'"/>';
 return '<svg class="woo-marker" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" aria-hidden="true">'+el+'</svg>';}
function dotHtml(n,size){var t=tierOf(n);return marker(t.mk,t.v,size||(n.type==='Country'?9:12),false,n.sust==='1');}
var ICON={close:'<path d="M5 5l10 10M15 5 5 15"/>',back:'<path d="M17 10H5M9 5.5 4.5 10 9 14.5"/>',fwd:'<path d="M3 10h12M11 5.5 15.5 10 11 14.5"/>',ext:'<path d="M8 4H4v12h12v-4"/><path d="M11 3h6v6M17 3l-8 8"/>'};
function icon(k,s){return '<svg width="'+(s||18)+'" height="'+(s||18)+'" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+ICON[k]+'</svg>';}
function legend(){var L=[['circle','--node-product','Product'],['hexagon','--node-ingredient','Ingredient'],['square','--node-source','Source, raw material'],['triangle-down','--node-industry','Industry'],['diamond','--node-concern','Concern'],['diamond','--node-consequence','Consequence'],['diamond','--node-impact','Impact'],['square','--node-country','Country',9],['square','--node-source','Outline: linked on one side only, or not yet linked',11,1],['circle','--node-product','Green: considered sustainable',11,0,1]];
 $('#legend').innerHTML=L.map(function(a){return '<li>'+marker(a[0],a[1],a[3]||11,a[4],a[5])+a[2]+'</li>';}).join('');}
function nb(id,sub,role){var n=byId[id];
 return '<button type="button" class="nb" data-go="'+esc(id)+'"><span style="display:flex;gap:8px;align-items:center;justify-content:space-between"><span style="display:flex;gap:8px;align-items:center">'+dotHtml(n)+esc(n.label)+'</span>'+(role?'<span class="role">'+esc(role)+'</span>':'')+'<span class="role">'+esc(tierOf(n).n)+'</span></span>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</button>';}
function groupBy(list,key){var g={},ord=[];list.forEach(function(x){var k=key(x);if(!g[k]){g[k]=[];ord.push(k);}g[k].push(x);});return ord.map(function(k){return {k:k,items:g[k]};});}
function refsHtml(r){return r.length?'<h3>References</h3><div class="refs">'+r.map(function(x){return '<span>'+esc(x)+'</span>';}).join('')+'</div>':'';}
function counts(m){var c={};m.forEach(function(v,k){var n=byId[k];if(v==='cty'||n.type==='Country')c.Country=(c.Country||0)+1;else c[n.type]=(c[n.type]||0)+1;});return c;}

/* Plain relationship verbs, read from the selected node's point of view.
   DNV: what the node leads to. UPV: what leads to the node. Keyed by the level of the listed node. */
var DNV={Composition:'Contains',Source:'Made from',rawMaterial:'Sourced from',Industry:'Supplied by',Concern:'Linked to',Consequence:'Leads to',Impact:'Results in'};
var UPV={Item:'Used in',Composition:'Used to make',Source:'Supplies',rawMaterial:'Supplies',Industry:'Linked to',Concern:'Caused by',Consequence:'Caused by'};
function verbOf(dir,k){return (dir==='down'?DNV:UPV)[k]||(dir==='down'?'Leads to':'Comes from');}
/* levels that share a verb share one list */
function byVerb(ids,dir){var o=[],m={};ids.forEach(function(x){var k=byId[x].type,v=verbOf(dir,k),lv=LV[k];if(!m[v]){m[v]={title:v,ids:[],lv:lv};o.push(m[v]);}m[v].ids.push(x);if(lv<m[v].lv)m[v].lv=lv;});return o;}
var CAP=25,CHIPS=4;
function chips(list,cap){
 if(!list.length)return '';
 var h='<div class="chips" aria-label="Countries">';
 list.forEach(function(e,i){h+='<button type="button" class="cc'+(i>=cap?' x':'')+'" data-go="'+esc(e.cty)+'">'+esc(byId[e.cty].label)+(e.label?' <span>· '+esc(e.label)+'</span>':'')+'</button>';});
 if(list.length>cap)h+='<button type="button" class="cc more" data-more="1">+'+(list.length-cap)+' more</button>';
 return h+'</div>';}
function descHtml(d){if(!d)return '';return '<p class="ds clamp">'+esc(d)+'</p><button type="button" class="rm" data-rm="1" hidden>Read more</button>';}
/* show "Read more" only for text that is actually cut off */
function fixClamps(root){root.querySelectorAll('.ds.clamp').forEach(function(p){
 if(p.offsetParent===null)return;
 var b=p.nextElementSibling;if(!b||b.getAttribute('data-rm')==null)return;
 if(p.scrollHeight>p.clientHeight+1)b.hidden=false;else{p.classList.remove('clamp');b.remove();}});}
/* the link between a listed node and the node it is listed under */
function edgeOf(parent,child,dir){
 var a=dir==='down'?out[parent].filter(function(e){return e.to===child;}):dir==='up'?inn[parent].filter(function(e){return e.from===child;}):sameOut[parent].filter(function(e){return e.to===child;}).concat(sameIn[parent].filter(function(e){return e.from===child;}));
 return a[0]||null;}
function relHtml(e){if(!e)return '';return descHtml(e.desc||e.label);}
function uniq(a){var s={};return a.filter(function(x){return s[x]?false:(s[x]=1);});}
function byLabel(a,b){return byId[a].label.localeCompare(byId[b].label);}
function byTier(a,b){return LV[byId[a].type]-LV[byId[b].type]||byId[a].label.localeCompare(byId[b].label);}
function kids(id,dir){return uniq(dir==='down'?out[id].map(function(e){return e.to;}):inn[id].map(function(e){return e.from;})).sort(byTier);}
function kidsLabel(id,dir){return byVerb(kids(id,dir),dir).map(function(g){return esc(g.title+' '+joinList(groupBy(g.ids,function(x){return byId[x].type;}).map(function(t){return nmOf(t.k,t.items.length);})));}).join(' · ');}
/* one row: name, description, countries, and (when dir is set) an arrow that opens the next level */
function item(id,desc,role,dir,parent){
 var n=byId[id],d=desc==null?n.desc:desc,k=dir?kids(id,dir).length:0,e=parent?edgeOf(parent,id,dir):null;
 return '<div class="it"'+(dir?' data-id="'+esc(id)+'" data-dir="'+dir+'"':'')+'><div class="hd"><span style="display:flex;align-items:center;gap:2px;min-width:0">'+
  (k?'<button type="button" class="tw" data-tw="1" aria-expanded="false" aria-label="Show what comes next for '+esc(n.label)+'">&#9656;</button>':'')+
  '<button type="button" class="nm" data-go="'+esc(id)+'">'+(n.type==='Country'?flagHtml(n):dotHtml(n))+'<span>'+esc(n.label)+'</span></button></span>'+
  (role?'<span class="rl">'+esc(role)+'</span>':(k?'<span class="role kl">'+kidsLabel(id,dir)+'</span>':''))+'</div>'+(e?relHtml(e):descHtml(d))+(dir?chips(ctyE[id],CHIPS):'')+(k?'<div class="kids" hidden></div>':'')+'</div>';}
function sect(title,items,render){
 if(!items.length)return '';
 var h='<details open class="sx"><summary>'+esc(title)+' <b>'+items.length+'</b></summary>';
 items.forEach(function(x,i){var r=render(x);h+=i>=CAP?r.replace('class="it"','class="it x"'):r;});
 if(items.length>CAP)h+='<button type="button" class="rm" data-more="1">Show all '+items.length+'</button>';
 return h+'</details>';}
/* next level under an opened row, grouped by level */
function expandItem(it){
 var box=it.querySelector(':scope > .kids'),btn=it.querySelector('.tw');if(!box)return;
 var open=box.hidden;
 if(open&&!box.dataset.f){
  var id=it.dataset.id,dir=it.dataset.dir,h='';
  byVerb(kids(id,dir),dir).forEach(function(g){
   h+='<div class="sub">'+esc(g.title)+' ('+g.ids.length+')</div>';
   g.ids.forEach(function(x,i){var r=item(x,null,'',dir,id);h+=i>=CAP?r.replace('class="it"','class="it x"'):r;});
   if(g.ids.length>CAP)h+='<button type="button" class="rm" data-more="1">Show all '+g.ids.length+'</button>';});
  box.innerHTML=h;box.dataset.f='1';}
 box.hidden=!open;btn.setAttribute('aria-expanded',open);if(open)fixClamps(box);}
function showNode(n){
 var el=$('#dossier'),t=tierOf(n),h='';
 h+='<div class="top"><span>'+navHtml()+'</span><button type="button" class="woo-icb" id="aClose" aria-label="Close details">'+icon('close')+'</button></div><div class="tier" style="color:var('+t.v+')">'+dotHtml(n,14)+esc(t.n)+'</div><h2>'+(n.type==='Country'?flagHtml(n):'')+esc(n.label)+'</h2>';
 if(n.sust==='1')h+='<span class="sus">'+marker('circle','--node-sustainable',11)+'Considered sustainable</span>';
 if(n.type==='Country'){
  var gs=groupBy(ctyE[n.id],function(e){return e.role;});
  if(!gs.length)h+='<div class="note">No roles are recorded for this country yet.</div>';
  ['market','industry','origin'].forEach(function(k){var g=gs.filter(function(x){return x.k===k;})[0];if(!g)return;
   h+=sect(KINDH[k],g.items.slice().sort(function(a,b){return byLabel(a.other,b.other);}),function(e){return item(e.other,e.desc,e.label);});});
 }else{
  if(n.desc)h+='<p class="lead">'+esc(n.desc)+'</p>';
  if(n.type==='Industry'&&!n.hasConcern)h+='<div class="note"><b>No concern linked yet.</b> This industry has not been researched for concerns. That is a gap, not a clean result.</div>';
  if(n.orphan)h+='<div class="note"><b>Not linked yet.</b> This entry has no links to anything else in the data yet.</div>';
  if(ctyE[n.id].length)h+=sect('Countries',ctyE[n.id].slice().sort(function(a,b){return byLabel(a.cty,b.cty);}),function(e){return item(e.cty,'',e.label);});
  /* direct neighbors only, grouped by level; each row opens to the next level */
  var secs=[];
  byVerb(kids(n.id,'up'),'up').forEach(function(g){secs.push({lv:g.lv,o:0,title:g.title,ids:g.ids,dir:'up'});});
  byVerb(kids(n.id,'down'),'down').forEach(function(g){secs.push({lv:g.lv,o:2,title:g.title,ids:g.ids,dir:'down'});});
  var rel={};sameOut[n.id].forEach(function(e){rel[e.to]=1;});sameIn[n.id].forEach(function(e){rel[e.from]=1;});
  var r=Object.keys(rel);if(r.length)secs.push({lv:LV[n.type],o:1,title:'Related to',ids:r,dir:null});
  secs.sort(function(a,b){return a.lv-b.lv||a.o-b.o;});
  secs.forEach(function(s){h+=sect(s.title,s.ids.sort(byLabel),function(id){return item(id,null,'',s.dir,n.id);});});
  if(n.refs.length)h+='<details class="sx"><summary>References <b>'+n.refs.length+'</b></summary><div class="refs">'+n.refs.map(function(x){return '<span>'+esc(x)+'</span>';}).join('')+'</div></details>';
 }
 var nx=alsoExplore(n);
 if(nx.length)h+='<div class="also"><h3>You might also be curious about</h3><p>Unexpected connections from across the map.</p><div class="chips">'+nx.map(function(x){return '<button type="button" class="woo-chip also-c" data-also="'+esc(x)+'">'+dotHtml(byId[x],11)+'<span>'+esc(byId[x].label)+'</span></button>';}).join('')+'</div></div>';
 h+='<div class="acts2"><button class="woo-btn woo-btn-sm woo-btn-block" type="button" id="aFit">View the map</button>'+
  '<div class="links"><a class="lk" href="https://web-of-origins-ai.vercel.app/" target="_blank" rel="noopener">Ask AI more<span class="woo-sr"> (opens the Ask AI app)</span>'+icon('ext',14)+'</a></div></div>';
 el.innerHTML=h;el.scrollTop=0;fixClamps(el);setSticky(n.label,t.n);
 $('#aFit').onclick=function(){select(n.id);scrollToStage();};
 $('#aClose').onclick=clearSel;[].forEach.call(el.querySelectorAll('[data-also]'),function(b){b.onclick=function(){select(b.getAttribute('data-also'));};});
 var bk=$('#aBack'),fw=$('#aFwd');if(bk)bk.onclick=function(){go(-1);};if(fw)fw.onclick=function(){go(1);};
 $('#legTrace').textContent=traceLine(n);phoneRoute();
}
/* suggestions: alternate between the entries behind the most concerns, consequences and impacts downstream and the most connected entries, skipping anything already on the selected route */
var RANK=null;
function ranks(){if(RANK)return RANK;var FP={Concern:1,Consequence:1,Impact:1},ids=N.filter(function(x){return x.type!=='Country';}).map(function(x){return x.id;}),dg={},fp={};
 ids.forEach(function(k){dg[k]=out[k].length+inn[k].length+sameOut[k].length+sameIn[k].length;
  var seen={},st=[k],c=0,y;while(st.length){y=st.pop();out[y].forEach(function(e){if(!seen[e.to]){seen[e.to]=1;if(FP[byId[e.to].type])c++;st.push(e.to);}});}fp[k]=c;});
 RANK={foot:ids.slice().sort(function(a,b){return fp[b]-fp[a]||dg[b]-dg[a]||byLabel(a,b);}),deg:ids.slice().sort(function(a,b){return dg[b]-dg[a]||fp[b]-fp[a]||byLabel(a,b);})};return RANK;}
function alsoExplore(n){if(n.type==='Country')return [];var r=routeOf(n.id).m,R=ranks(),pick=[],seen={},ia=0,ib=0,turn=0;
 function next(list,i){while(i<list.length&&(r.has(list[i])||seen[list[i]]))i++;return i;}
 while(pick.length<6&&(ia<R.foot.length||ib<R.deg.length)){
  if(turn%2===0){ia=next(R.foot,ia);if(ia<R.foot.length){seen[R.foot[ia]]=1;pick.push(R.foot[ia]);}}
  else{ib=next(R.deg,ib);if(ib<R.deg.length){seen[R.deg[ib]]=1;pick.push(R.deg[ib]);}}
  turn++;}
 return pick;}
function hoverText(n){
 var nb={};
 if(n.type==='Country')ctyE[n.id].forEach(function(e){nb[e.other]=1;});
 else{out[n.id].forEach(function(e){nb[e.to]=1;});inn[n.id].forEach(function(e){nb[e.from]=1;});sameOut[n.id].forEach(function(e){nb[e.to]=1;});sameIn[n.id].forEach(function(e){nb[e.from]=1;});}
 var ids=Object.keys(nb).sort(byTier);
 if(!ids.length&&n.type!=='Country')ids=uniq(ctyE[n.id].map(function(e){return e.cty;}));
 if(!ids.length)return 'No direct links yet';
 var SHOW=4,names=ids.map(function(x){return byId[x].label;});
 if(names.length<=SHOW+1)return 'Directly linked to '+joinList(names);
 var more=names.length-SHOW;
 return 'Directly linked to '+names.slice(0,SHOW).join(', ')+' and '+more+' more';}
function nmOf(k,c){var t=TIERS[LV[k]];return c+' '+(c===1?t.n.toLowerCase():t.p.toLowerCase());}
function joinList(a){return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];}
var SD={Composition:'contains',Source:'is made from',rawMaterial:'is sourced from',Industry:'is supplied by',Concern:'is linked to',Consequence:'leads to',Impact:'results in'};
var SU={Item:'is used in',Composition:'is used to make',Source:'supplies',rawMaterial:'supplies',Industry:'is linked to',Concern:'is caused by',Consequence:'is caused by'};
/* summary line: name the next items downstream (up to 3 per level, then + N more) */
function downLine(n){var d=kids(n.id,'down');if(!d.length)d=kids(n.id,'up');if(!d.length)return '';
 var nm=[];groupBy(d,function(x){return byId[x].type;}).forEach(function(g){g.items.slice(0,3).forEach(function(x){nm.push(byId[x].label);});});
 var more=d.length-nm.length;
 return n.label+' is associated with '+(more?nm.join(', ')+' + '+more+' more':joinList(nm))+'.';}
function traceLine(n){
 if(n.type!=='Country'){var dl=downLine(n);if(dl)return dl;}
 else{var cs=uniq(ctyE[n.id].map(function(e){return e.other;}));if(cs.length){
  var pick=groupBy(cs,function(x){return byId[x].type;}).sort(function(a,b){return LV[a.k]-LV[b.k];}).map(function(g){return g.items.sort(function(a,b){return byId[b].deg-byId[a].deg||byLabel(a,b);})[0];});
  var nm=pick.map(function(x){return byId[x].label;}),more=cs.length-nm.length;
  return n.label+' is linked to '+(more?nm.join(', ')+', and '+more+' more':joinList(nm))+'.';}}
 if(n.type==='Country'){
  var by={market:{},industry:{},origin:{}};ctyE[n.id].forEach(function(e){by[e.role][e.other]=1;});
  var k1=Object.keys(by.market).length,k2=Object.keys(by.industry).length,k3=Object.keys(by.origin).length,p=[];
  if(k1)p.push(nmOf('Item',k1)+' as a market');if(k2)p.push(nmOf('Industry',k2));if(k3)p.push(k3+(k3===1?' source or raw material':' sources and raw materials'));
  return p.length?n.label+' is linked to '+joinList(p)+'.':n.label+' has no roles recorded yet.';}
 var ph=[],pm={};
 function add(map,dir){groupBy(kids(n.id,dir),function(x){return byId[x].type;}).forEach(function(g){var p=map[g.k]||(dir==='down'?'leads to':'comes from');if(!pm[p]){pm[p]=[];ph.push(p);}pm[p].push(nmOf(g.k,g.items.length));});}
 add(SU,'up');add(SD,'down');
 var raw=ph.map(function(p){return p+' '+joinList(pm[p]);});
 var cs=uniq(ctyE[n.id].map(function(e){return e.cty;}));
 if(cs.length)raw.push('is associated with '+cs.length+(cs.length===1?' country':' countries'));
 var parts=raw.map(function(p,i){return i>0&&/^is /.test(p)&&/^is /.test(raw[i-1])?p.slice(3):p;});
 return parts.length?n.label+' '+joinList(parts)+'.':n.label+' has no direct links yet.';}
function showGroup(title,ids,note){
 var h='<div class="top"><span class="kicker">Group</span><button type="button" class="woo-icb" id="aClose" aria-label="Close details">'+icon('close')+'</button></div><h2>'+esc(title)+'</h2>'+(note?'<div class="note">'+note+'</div>':'')+
  groupBy(ids.map(function(i){return byId[i];}),function(n){return n.type;}).map(function(g){return sect(tierOf(g.items[0]).p,g.items.map(function(n){return n.id;}).sort(byLabel),function(id){return item(id);});}).join('')+
  '<div class="acts2"><button class="woo-btn woo-btn-sm woo-btn-block" type="button" id="aNext">Look up another entry</button></div>';
 $('#dossier').innerHTML=h;$('#dossier').scrollTop=0;fixClamps($('#dossier'));setSticky(title,'Group');$('#aClose').onclick=clearSel;$('#aNext').onclick=lookUp;$('#legTrace').textContent=title+' · '+ids.length+' entries';
}
function hideHint(){var h=$('#hint');if(h)h.hidden=true;}
function resizeNet(){if(!network)return;network.setSize('100%','100%');network.redraw();}
(function(){var mq=matchMedia('(min-width:701px)'),f=function(){resizeNet();};mq.addEventListener?mq.addEventListener('change',f):mq.addListener(f);})();
function openPanel(){$('.explorer').classList.add('sel');resizeNet();}
var stkOn=false,stkRaf=0;
function stkUpdate(){
 var bar=$('#stk');if(!stkOn){bar.hidden=true;return;}
 var d=$('#dossier'),h=d.querySelector('h2');if(!h){bar.hidden=true;return;}
 var dr=d.getBoundingClientRect(),hr=h.getBoundingClientRect(),top=parseFloat(getComputedStyle(bar).top)||0;
 bar.style.left=dr.left+'px';bar.style.width=dr.width+'px';
 bar.hidden=!(hr.bottom<top&&dr.bottom>top+48);}
function stkReq(){if(stkRaf)return;stkRaf=requestAnimationFrame(function(){stkRaf=0;stkUpdate();});}
function setSticky(name,kind){$('#stkN').textContent=name;$('#stkK').textContent=kind;stkOn=true;stkUpdate();}
function clearSticky(){stkOn=false;$('#stk').hidden=true;}
window.addEventListener('scroll',stkReq,true);window.addEventListener('resize',stkReq);setInterval(function(){if(stkOn)stkUpdate();},300);
function showEmpty(){
 clearSticky();
 var had=$('.explorer').classList.contains('sel');
 $('.explorer').classList.remove('sel');$('#dossier').innerHTML='';
 if(had)resizeNet();
 var cn=N.filter(function(n){return n.type==='Country';}).length;
 $('#legTrace').textContent=(N.length-cn)+' entries, '+cn+' countries, '+E.length+' links';var ic=$('#introCount');if(ic)ic.textContent=(N.length-cn)+' entries and '+cn+' countries';
 phoneRoute();
}
/* the search field and starting-point chips show what is selected */
function syncSearch(n){var q=$('#q');if(q){q.value=n?n.label:'';$('#qx').hidden=!q.value;}[].forEach.call(document.querySelectorAll('#start .woo-chip'),function(b){b.setAttribute('aria-pressed',!!n&&b.dataset.id===n.id);});}
function lookUp(){clearSel();var b=$('.bar').getBoundingClientRect();window.scrollTo({top:b.top+scrollY-24,behavior:'smooth'});setTimeout(function(){var q=$('#q');q.focus();q.select();},300);}

/* phone route: at 700px and below the wide network is hidden and the selected route is drawn top to bottom,
   the same way as the homepage preview: up to 3 entries per level, 2 links followed per entry, most connected first.
   Everything left out is counted as "+N more" and is listed in the details below. */
var PH=matchMedia('(max-width:700px)'),PQ=[['What links toothpaste to a quarry?','Toothpaste'],['What do crab sticks have to do with commercial fishing?','Crab Sticks'],['How might glucosamine relate to soil contamination?','Glucosamine']];
var RNAMES=['Product','Ingredient','Made from','Comes from','Industry','Problem','Consequence','Wider impact'];
function phonePick(id){
 var CAP=3,BR=2,cols={},side={},byDeg=function(a,b){return byId[b].deg-byId[a].deg||byId[a].label.localeCompare(byId[b].label);};
 if(byId[id].type==='Country'){
  uniq(ctyE[id].map(function(e){return e.other;})).sort(byDeg).forEach(function(x){var L=LV[byId[x].type];(cols[L]=cols[L]||[]).push(x);});
  var over={};Object.keys(cols).forEach(function(L){over[L]=Math.max(0,cols[L].length-CAP);cols[L]=cols[L].slice(0,CAP);});
  return {cols:cols,side:side,over:over};
 }
 var L0=LV[byId[id].type];cols[L0]=[id];
 [['down',1],['up',-1]].forEach(function(d){
  var placed=[id],picks={};
  for(var L=L0+d[1];L>=0&&L<TIERS.length;L+=d[1]){
   var col=[];
   placed.forEach(function(p){
    if(!picks[p])picks[p]=uniq(d[0]==='down'?out[p].map(function(e){return e.to;}):inn[p].map(function(e){return e.from;})).sort(byDeg).slice(0,BR);
    picks[p].forEach(function(c){if(LV[byId[c].type]===L&&col.indexOf(c)<0&&col.length<CAP)col.push(c);});});
   if(col.length){cols[L]=col;col.forEach(function(c){placed.push(c);side[c]=d[0];});}
  }});
 return {cols:cols,side:side,over:{}};
}
function phoneRoute(){
 var el=$('#vroute');if(!el)return;
 if(!PH.matches||!N.length){el.innerHTML='';return;}
 var had=el.contains(document.activeElement);
 if(!selId){
  el.removeAttribute('role');el.removeAttribute('aria-label');
  var qs=PQ.map(function(q){var n=N.filter(function(x){return x.label===q[1];})[0];return n?'<li><button type="button" data-route="'+esc(n.id)+'"><span>'+esc(q[0])+'</span><span class="go">Trace it'+icon('fwd',14)+'</span></button></li>':'';}).join('');
  el.innerHTML=qs?'<div class="vq"><h2>Trace a substance’s pathway</h2><p>Try one of these questions, or search above.</p><ul>'+qs+'</ul></div>':'';
  return;
 }
 var W0=360,ROW=128,P=phonePick(selId),cols=P.cols,lv=Object.keys(cols).map(Number).sort(function(a,b){return a-b;}),pos={},svg='',tags='',btns='',H=lv.length*ROW+6;
 var rad=function(id){var n=byId[id];return Math.round((TIERS[LV[n.type]].s+Math.min(8,n.deg*.4))*1.2+(id===selId?4:0));};
 var col=function(id){var n=byId[id];return 'var('+(n.sust==='1'?'--node-sustainable':tierOf(n).v)+')';};
 lv.forEach(function(L,k){
  var y=6+k*ROW,ids=cols[L].slice(),bx=function(id){var nb=out[id].map(function(e){return e.to;}).concat(inn[id].map(function(e){return e.from;})).filter(function(j){return pos[j];});return nb.length?nb.reduce(function(a,j){return a+pos[j].x;},0)/nb.length:W0/2;};
  var xs={};ids.forEach(function(id){xs[id]=bx(id);});ids.sort(function(a,b){return xs[a]-xs[b];});
  ids.forEach(function(id,m){pos[id]={x:Math.round(W0*(2*m+1)/(2*ids.length)),y:y+50,n:ids.length};});
  svg+='<path class="vl" d="M0 '+y+'H'+W0+'"/>';
  tags+='<span class="vn" style="top:'+(y+5)+'px;color:var('+TIERS[L].v+')">'+RNAMES[L]+(P.over[L]?'<small>+'+P.over[L]+' more</small>':'')+'</span>';
 });
 /* a country is linked to each entry by itself, so its view has no lines between entries */
 var done={};
 if(byId[selId].type!=='Country')E.forEach(function(e){
  if(e.kind==='cty'||e.same||!pos[e.from]||!pos[e.to]||done[e.from+'>'+e.to])return;done[e.from+'>'+e.to]=1;
  var p=pos[e.from],q=pos[e.to],on=e.from===selId||e.to===selId,y0=p.y+rad(e.from)+(e.from===selId?7:0),tip=q.y-rad(e.to)-(e.to===selId?7:0)-2,end=tip-6,m=(y0+end)/2;
  svg+='<g style="opacity:'+(on?.95:.55)+'"><path fill="none" style="stroke:'+col(e.to)+';stroke-width:'+(on?2:1.3)+'" d="M'+p.x+' '+y0+'C'+p.x+' '+m+' '+q.x+' '+m+' '+q.x+' '+end+'"/><path style="fill:'+col(e.to)+'" d="M'+q.x+' '+tip+'l-3.5 -6h7Z"/></g>';});
 lv.forEach(function(L){cols[L].slice().sort(function(a,b){return pos[a].x-pos[b].x;}).forEach(function(id){
  var n=byId[id],t=tierOf(n),p=pos[id],r=rad(id),self=id===selId,h=0;
  if(byId[selId].type!=='Country'){
   if(self||P.side[id]==='down')h+=uniq(out[id].map(function(e){return e.to;})).filter(function(j){return !pos[j];}).length;
   if(self||P.side[id]==='up')h+=uniq(inn[id].map(function(e){return e.from;})).filter(function(j){return !pos[j];}).length;}
  btns+='<button type="button" class="vb'+(self?' self':'')+'" data-route="'+esc(id)+'"'+(self?' aria-current="true"':'')+' style="left:'+(p.x/W0*100).toFixed(3)+'%;top:'+(p.y-26)+'px;width:'+(p.n===1?'70%':'calc('+(100/p.n).toFixed(2)+'% - 6px)')+'"><span class="vm"><span>'+marker(t.mk,t.v,r*2,n.hollow,n.sust==='1')+'</span></span><span class="vt">'+esc(n.label)+'<span class="woo-sr">, '+esc(t.n.toLowerCase())+'</span></span>'+(h?'<small>+'+h+' more</small>':'')+'</button>';});});

 el.setAttribute('role','group');el.setAttribute('aria-label','Route of '+byId[selId].label+', products at the top, impacts at the bottom');
 el.innerHTML='<div class="vw" style="height:'+H+'px"><svg viewBox="0 0 '+W0+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'+svg+'</svg>'+tags+btns+'</div>'+(btns.indexOf('more</small>')>0||tags.indexOf('more</small>')>0?'<p class="vnote">Showing the most connected links at each level. The details below list every direct link.</p>':'');
 if(had){var s=el.querySelector('.self');if(s)s.focus({preventScroll:true});}
}
PH.addEventListener?PH.addEventListener('change',phoneRoute):PH.addListener(phoneRoute);

/* init */
function mkOptions(){return {
 autoResize:true,physics:false,layout:{improvedLayout:false},
 interaction:{hover:true,tooltipDelay:150,hideEdgesOnDrag:true,zoomView:true,dragView:true,zoomSpeed:.7,keyboard:false},
 nodes:{shape:'dot',borderWidth:1,chosen:true},
 edges:{smooth:{type:'cubicBezier',forceDirection:'vertical',roundness:.55},selectionWidth:0,hoverWidth:0,chosen:false},
};}
function init(nodes,edges){
 build(nodes,edges);layout();
 var items=N.map(function(n){var t=tierOf(n);return {id:n.id,label:n.label,title:hoverText(n),x:n.x,y:n.y,shape:t.shape,fixed:true};});
 items.push({id:'_pad',x:PADX,y:3.5*BAND,size:1,label:' ',shape:'dot',color:{background:'rgba(0,0,0,0)',border:'rgba(0,0,0,0)'},fixed:true,chosen:false,font:{size:0},title:undefined});
 items.push({id:'_pad2',x:W+120,y:3.5*BAND,size:1,label:' ',shape:'dot',color:{background:'rgba(0,0,0,0)',border:'rgba(0,0,0,0)'},fixed:true,chosen:false,font:{size:0}});
 nodesDS=new vis.DataSet(items);
 edgesDS=new vis.DataSet(E.map(function(e){
  var o={id:e.id,from:e.kind==='cty'?e.cty:e.from,to:e.kind==='cty'?e.other:e.to,title:undefined};
  if(e.kind==='cty')o.smooth={type:'continuous',roundness:.2};
  else if(e.same)o.smooth={type:'curvedCW',roundness:.3};
  return o;}));
 network=new vis.Network($('#net'),{nodes:nodesDS,edges:edgesDS},mkOptions());
 network.on('beforeDrawing',function(ctx){
  var z=[[-.5,1.5,'--node-product'],[1.5,4.5,'--node-source'],[4.5,7.5,'--node-impact']];
  z.forEach(function(a){ctx.fillStyle=hexA(cssv(a[2]),.05);ctx.fillRect(PADX-300,a[0]*BAND,W-PADX+700,(a[1]-a[0])*BAND);});
  ctx.save();ctx.strokeStyle=hexA(cssv('--node-concern'),.8);ctx.setLineDash([14,10]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(PADX-300,4.5*BAND);ctx.lineTo(W+400,4.5*BAND);ctx.stroke();ctx.restore();});
 network.on('afterDrawing',placeLabels);
 network.on('afterDrawing',selRing);
 network.on('click',function(p){
  var id=p.nodes&&p.nodes[0];
  if(id&&byId[id]){select(id);}else if(lit){clearSel();}});
 network.on('zoom',function(){var s=network.getScale();var key=(s<.5?0:s<.75?1:2)+':'+Math.round(Math.log(s)*(lit?10:4));if(key!==lastKey){lastKey=key;clearTimeout(init._t);init._t=setTimeout(render,90);}});
 mkLabels();
 $('#load').hidden=true;
 network.once('afterDrawing',function(){network.fit({nodes:items.map(function(i){return i.id;}),animation:false});lastKey='';setTimeout(render,50);openFromUrl();});
 showEmpty();legend();browse();starts();search();
}

/* deep link: /datavis#node=<node id>, the format the old page and published articles already use.
   Country rows are merged by name, so their original ids are looked up in aliasId. */
function openFromUrl(){var h=location.hash;if(h.indexOf('#node=')!==0)return;var id;try{id=decodeURIComponent(h.slice(6));}catch(e){return;}
 if(!byId[id]&&aliasId[id])id=aliasId[id].id;if(byId[id])setTimeout(function(){select(id);scrollToStage();},80);}

/* selected node: dashed outline following the node's shape, a few pixels outside it */
function selRing(ctx){if(!selId||!nodesDS)return;var d=nodesDS.get(selId),p=network.getPositions([selId])[selId];if(!d||!p)return;
 var k=network.getScale(),o=6/k,x=p.x,y=p.y,r;
 ctx.save();ctx.strokeStyle=cssv('--ink');ctx.lineWidth=1.5/k;ctx.setLineDash([4/k,3/k]);ctx.beginPath();
 if(d.shape==='square'){r=d.size+o;ctx.rect(x-r,y-r,2*r,2*r);}
 else if(d.shape==='diamond'){r=d.size+o*Math.SQRT2;ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();}
 else if(d.shape==='hexagon'){r=d.size+o*1.15;ctx.moveTo(x+r,y);for(var j=1;j<6;j++)ctx.lineTo(x+r*Math.cos(j*Math.PI/3),y+r*Math.sin(j*Math.PI/3));ctx.closePath();}
 else if(d.shape==='triangleDown'){var sd=(d.size+o*2)*2,ir=Math.sqrt(3)/6*sd,th=Math.sqrt(sd*sd-sd*sd/4);ctx.moveTo(x,y+(th-ir));ctx.lineTo(x-sd/2,y-ir);ctx.lineTo(x+sd/2,y-ir);ctx.closePath();}
 else ctx.arc(x,y,d.size+o,0,Math.PI*2);
 ctx.stroke();ctx.restore();}
/* tier labels */
var TL=[];
function mkLabels(){
 var st=$('#stage');
 TIERS.forEach(function(t,i){var d=document.createElement('div');d.className='tl';d.style.color='var('+t.v+')';d.dataset.y=i*BAND;d.textContent=t.p+' · '+N.filter(function(n){return n.type===t.k;}).length;st.appendChild(d);TL.push(d);});
 var R=[['Product','item'],['Ingredient','composition'],['Made from','source'],['Comes from','raw material'],['Industry','industry'],['Problem','concern'],['Consequence','consequence'],['Wider impact','impact']],rl=$('#rail'),rh='';
 [['--node-product',-.5,1.5],['--node-source',1.5,4.5],['--node-impact',4.5,7.5]].forEach(function(z){rh+='<div class="zs" aria-hidden="true" style="background:var('+z[0]+')" data-a="'+z[1]+'" data-b="'+z[2]+'"></div>';});
 TIERS.forEach(function(t,i){rh+='<div class="tr" data-y="'+(i*BAND)+'"><b style="color:var('+t.v+')">'+marker(t.mk,t.v,11)+R[i][0]+'</b><small data-d="'+R[i][1]+' · '+N.filter(function(n){return n.type===t.k;}).length+'">'+R[i][1]+' · '+N.filter(function(n){return n.type===t.k;}).length+'</small></div>';});
 rl.innerHTML=rh;rl.classList.add('on');st.classList.add('hasrail');resizeNet();
 var cr=document.createElement('div');cr.className='tl';cr.style.color='var(--ink-muted)';cr.dataset.y=-.5*BAND;cr.dataset.x=RAIL;cr.textContent='Countries · '+N.filter(function(n){return n.type==='Country';}).length;cr.id='ctyLbl';st.appendChild(cr);TL.push(cr);
}
var raf=0;
function placeRail(h){var rl=$('#rail');if(!rl||!rl.offsetWidth)return;
 var y0=network.canvasToDOM({x:0,y:0}).y,sp=network.canvasToDOM({x:0,y:BAND}).y-y0,rh=Math.min(80,sp);rl.classList.toggle('tight',rh<34);
 rl.querySelectorAll('.zs').forEach(function(z){var a=y0+(+z.dataset.a)*sp,b=y0+(+z.dataset.b)*sp;z.style.top=a+'px';z.style.height=Math.max(0,b-a)+'px';});
 rl.querySelectorAll('.tr').forEach(function(r){var c=y0+(+r.dataset.y/BAND)*sp,t=c-rh/2;r.style.top=t+'px';r.style.height=rh+'px';r.style.visibility=(t+rh<0||t>h||rh<16)?'hidden':'';var sm=r.querySelector('small');if(sm)sm.style.webkitLineClamp=Math.max(1,Math.floor((rh-20)/12.5));});}
/* rail sub-labels: the selected node's flow at each level (up to 3 names, then + N more) */
function railFlow(){var rl=$('#rail');if(!rl)return;var rows=rl.querySelectorAll('.tr');
 TIERS.forEach(function(t,i){var sm=rows[i]&&rows[i].querySelector('small');if(!sm)return;
  if(!lit){sm.textContent=sm.dataset.d;sm.className='';sm.removeAttribute('title');return;}
  var a=N.filter(function(n){var st=lit.get(n.id);return n.type===t.k&&(st==='self'||st==='up'||st==='down');});
  a.sort(function(x,y){return (y.id===selId)-(x.id===selId)||x.label.localeCompare(y.label);});
  if(!a.length){sm.textContent='—';sm.className='none';sm.removeAttribute('title');return;}
  var names=a.map(function(n){return n.label;}),txt=names.slice(0,3).join(', ')+(names.length>3?', + '+(names.length-3)+' more':'');
  sm.textContent=txt;sm.className='ls';sm.title=names.join(', ');});}
function placeLabels(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;var h=$('#stage').clientHeight,ox=$('#net').offsetLeft;placeRail(h);
 TL.forEach(function(d){var p=network.canvasToDOM({x:0,y:+d.dataset.y});var top=p.y-9;d.style.top=top+'px';d.style.display=(top<-12||top>h-20)?'none':'';
  if(d.dataset.x){var q=network.canvasToDOM({x:+d.dataset.x,y:0});d.style.left=Math.max(ox+8,ox+q.x-30)+'px';d.style.top=(p.y)+'px';}
  else d.style.left='8px';
  });});}

/* browse by level */
function browse(){
 var box=$('#browseBody'),tabs=TIERS.map(function(t){return {k:t.k,p:t.p};}).concat([{k:'Country',p:'Countries'}]),cur='Item',PAGE=innerWidth<700?24:48,shown=PAGE,qv='',sort='az',letter='';
 function ltr(n){var c=n.label.charAt(0).toUpperCase();return /[A-Z]/.test(c)?c:'#';}
 function pool(){return N.filter(function(n){return n.type===cur;});}
 function pname(){return tabs.filter(function(t){return t.k===cur;})[0].p.toLowerCase();}
 function frame(){
  var P=pool();
  box.innerHTML='<div class="btabs" role="group" aria-label="Tier">'+tabs.map(function(t){return '<button type="button" class="woo-chip" data-bt="'+t.k+'" aria-pressed="'+(t.k===cur)+'">'+t.p+' <span class="mono">'+N.filter(function(n){return n.type===t.k;}).length+'</span></button>';}).join('')+'</div>'+
  '<div class="btools"><input type="search" id="bq" placeholder="Filter '+esc(pname())+'" aria-label="Filter '+esc(pname())+'" autocomplete="off"><div class="bsort" role="group" aria-labelledby="bsortLb"><span id="bsortLb">Sort by</span><button type="button" data-bs="az" aria-pressed="true">A to Z</button><button type="button" data-bs="deg" aria-pressed="false">Most connected</button></div></div>'+
  '<div class="bax" id="bax" role="group" aria-label="Jump to letter" hidden></div><div class="bmeta" id="bmeta" aria-live="polite"></div><div class="blist" id="blist"></div><div class="bmore" id="bmore"></div>';
  list();}
 function list(){
  var P=pool(),v=qv.trim().toLowerCase(),L=P.filter(function(n){return !v||n.label.toLowerCase().indexOf(v)>-1;});
  var axOn=sort==='az'&&uniq(P.map(ltr)).length>1,ax=$('#bax',box);
  if(axOn){var ls=uniq(P.map(ltr)).sort();ax.innerHTML='<button type="button" data-bl="" aria-pressed="'+(!letter)+'">All</button>'+ls.map(function(c){return '<button type="button" data-bl="'+c+'" aria-pressed="'+(letter===c)+'">'+c+'</button>';}).join('');}
  ax.hidden=!axOn;
  if(axOn&&letter)L=L.filter(function(n){return ltr(n)===letter;});
  L.sort(sort==='deg'?function(a,b){return (b.deg-a.deg)||a.label.localeCompare(b.label);}:function(a,b){return a.label.localeCompare(b.label);});
  var h='';L.slice(0,shown).forEach(function(n){h+='<button type="button" class="brow" data-go="'+esc(n.id)+'"><span class="bn">'+dotHtml(n)+'<span>'+esc(n.label)+'</span></span>'+(n.deg?'<span class="bc">'+n.deg+(n.deg===1?' link':' links')+'</span>':'')+'</button>';});
  $('#blist',box).innerHTML=h||'<p style="color:var(--ink-muted);font-size:15px;margin:6px 0">Nothing matches in '+esc(pname())+' yet. Try a shorter word, or search every entry above the map.</p>';
  $('#bmeta',box).textContent=L.length?('Showing '+Math.min(shown,L.length)+' of '+L.length+' '+pname()):'';
  $('#blist',box).classList.toggle('fade',L.length>shown);$('#bmore',box).innerHTML=L.length>shown?'<button type="button" class="woo-btn woo-btn-sm" data-bm="1">Show '+Math.min(PAGE,L.length-shown)+' more</button>':'';}
 box.addEventListener('click',function(e){
  var b=e.target.closest('[data-bt]');if(b){cur=b.getAttribute('data-bt');shown=PAGE;qv='';sort='az';letter='';frame();return;}
  b=e.target.closest('[data-bs]');if(b){sort=b.getAttribute('data-bs');shown=PAGE;letter='';[].forEach.call(box.querySelectorAll('[data-bs]'),function(x){x.setAttribute('aria-pressed',x===b);});list();return;}
  b=e.target.closest('[data-bl]');if(b){letter=b.getAttribute('data-bl');shown=PAGE;list();return;}
  if(e.target.closest('[data-bm]')){shown+=PAGE;list();var r=$('#blist',box).querySelectorAll('.brow');var f=r[shown-PAGE];if(f)f.focus({preventScroll:true});}});
 box.addEventListener('input',function(e){if(e.target.id==='bq'){qv=e.target.value;shown=PAGE;letter='';list();}});
 frame();
}

/* search */
function search(){
 var q=$('#q'),res=$('#results');
 function find(v){v=v.trim().toLowerCase();if(!v)return[];
  var a=N.filter(function(n){return n.label.toLowerCase().indexOf(v)>-1;});
  a.sort(function(x,y){var xs=x.label.toLowerCase().indexOf(v)===0?0:1,ys=y.label.toLowerCase().indexOf(v)===0?0:1;return xs-ys||x.label.localeCompare(y.label);});
  return a.slice(0,10);}
 function show(){var a=find(q.value);if(!a.length){res.hidden=!q.value.trim();res.innerHTML=q.value.trim()?'<li style="padding:10px 12px;font-size:15px;color:var(--ink-muted)">Nothing matches yet. Try a shorter word, or browse every entry below the map.</li>':'';$('#resCount').textContent=q.value.trim()?'No results':'';return;}
  res.innerHTML=a.map(function(n){return '<li><button type="button" data-go="'+esc(n.id)+'"><span class="nm">'+dotHtml(n)+'<span>'+esc(n.label)+'</span></span><span class="t">'+esc(tierOf(n).n)+'</span></button></li>';}).join('');res.hidden=false;$('#resCount').textContent=a.length+(a.length===1?' result':' results');}
 q.addEventListener('input',function(){$('#qx').hidden=!q.value;show();});$('#qx').addEventListener('click',function(){q.value='';$('#qx').hidden=true;res.hidden=true;if(selId||groupIds)clearSel();q.focus();});q.addEventListener('focus',show);
 $('#sf').addEventListener('submit',function(e){e.preventDefault();var a=find(q.value);if(a.length){select(a[0].id);res.hidden=true;scrollToStage();}});
 document.addEventListener('click',function(e){if(!e.target.closest('.find'))res.hidden=true;});
 q.addEventListener('keydown',function(e){if(e.key==='Escape')res.hidden=true;});
}
function scrollToStage(){var r=$('#stage').getBoundingClientRect();if(r.top<0||r.top>innerHeight*.5)window.scrollTo({top:r.top+scrollY-24,behavior:'smooth'});}
function starts(){
 var w=$('#start');['Glucosamine','Corn','Climate Change','USA'].forEach(function(l){
  var n=N.filter(function(x){return x.label.toLowerCase()===l.toLowerCase();})[0]||N.filter(function(x){return x.type!=='Country'&&x.label.toLowerCase().indexOf(l.toLowerCase())===0;})[0];
  if(!n)return;var b=document.createElement('button');b.type='button';b.className='woo-chip';b.setAttribute('aria-pressed','false');b.dataset.id=n.id;b.textContent=n.label;b.onclick=function(){select(n.id);scrollToStage();};w.appendChild(b);});
}

/* global delegation for dossier + results */
document.addEventListener('error',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('flag')&&t.tagName==='IMG'){var c=t.getAttribute('data-code');var sp=document.createElement('span');sp.className='flag em';sp.setAttribute('aria-hidden','true');sp.textContent=c?emojiFlag(c):'';t.replaceWith(sp);}},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&lit&&!e.target.closest('.find'))clearSel();});
document.addEventListener('click',function(e){
 var m=e.target.closest('[data-more]');if(m){var box=m.parentNode;box.classList.add('all');m.remove();fixClamps(box);return;}
 var tw=e.target.closest('[data-tw]');if(tw){expandItem(tw.closest('.it'));return;}
 var vr=e.target.closest('[data-route]');if(vr){select(vr.getAttribute('data-route'));return;}
 var rm=e.target.closest('[data-rm]');if(rm){var p=rm.previousElementSibling;var o=p.classList.toggle('clamp');rm.textContent=o?'Read more':'Show less';return;}
 var b=e.target.closest('[data-go]');if(b){select(b.getAttribute('data-go'));$('#results').hidden=true;if(b.closest('#results,#browseBody'))scrollToStage();}});

/* toolbar */
function zoomBy(f){var s=network.getScale()*f;network.moveTo({scale:s,animation:{duration:250}});setTimeout(render,300);}
$('#zi').onclick=function(){zoomBy(1.4);};$('#zo').onclick=function(){zoomBy(1/1.4);};
function fitAll(){network.fit({nodes:nodesDS.getIds(),animation:{duration:500}});setTimeout(render,550);}
$('#fit').onclick=function(){if(lit&&lit.size){network.fit({nodes:Array.from(lit.keys()),animation:{duration:500}});setTimeout(render,550);}else fitAll();};
$('#reset').onclick=function(){clearSel();fitAll();};

/* theme */
var root=document.documentElement,mq=window.matchMedia('(prefers-color-scheme: dark)');
function isDark(){var t=root.getAttribute('data-theme');return t?t==='dark':mq.matches;}
/* The Atlas has no theme button: the site header's toggle sets data-theme on <html>, and the map redraws when it changes.
   The inline theme script in <head> sets data-theme before first paint. */
new MutationObserver(function(){render();}).observe(root,{attributes:true,attributeFilter:['data-theme']});
if(mq.addEventListener)mq.addEventListener('change',function(){render();});

$('#hintX').addEventListener('click',function(){$('#hint').hidden=true;});
/* go */
var atlasEl=document.getElementById('atlas');
/* "Last updated" is the newer of the two files' Last-Modified dates. It stays hidden if the server sends none. */
var dataDate=0;
function noteDate(r){var t=Date.parse(r.headers.get('Last-Modified')||'');if(!t||t<=dataDate)return;dataDate=t;var u=$('#updated');
 u.innerHTML='Last updated: <time datetime="'+new Date(t).toISOString().slice(0,10)+'">'+new Date(t).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'})+'</time>';u.hidden=false;}
Promise.all([fetch(atlasEl.dataset.nodes||'nodes.csv').then(function(r){if(!r.ok)throw 0;noteDate(r);return r.text();}),fetch(atlasEl.dataset.edges||'edges.csv').then(function(r){if(!r.ok)throw 0;noteDate(r);return r.text();})])
.then(function(a){init(parse(a[0]),parse(a[1]));})
.catch(function(){$('#load').textContent='We couldn’t load the entries just now. Please try again in a few minutes.';});
})();
