const $=id=>document.getElementById(id);
const KEY='mixbook_v1';
let state=JSON.parse(localStorage.getItem(KEY)||'null')||{mixes:[],selected:[],bases:[]};
const norm=s=>s.trim().replace(/\\s+/g,' ').toLocaleLowerCase('ru');
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function ingredients(text){return text.split(/[,+]/).map(x=>x.trim()).filter(Boolean).filter((x,i,a)=>a.findIndex(y=>norm(y)===norm(x))===i)}
function keyOf(arr){return arr.map(norm).sort().join('|')}
function allIngredients(){return [...new Set(state.mixes.flatMap(m=>m.items))].sort((a,b)=>a.localeCompare(b,'ru'))}
function render(){
 $('count').textContent=state.mixes.length;
 const q=norm($('inventorySearch').value||'');
 $('inventoryChips').innerHTML=allIngredients().filter(x=>norm(x).includes(q)).map(x=>`<button class="chip ${state.selected.some(s=>norm(s)===norm(x))?'on':''}" data-ingredient="${esc(x)}">${esc(x)}</button>`).join('')||'<span class="hint">Сначала загрузи миксы — ингредиенты появятся здесь.</span>';
 $('selectedCount').textContent=state.selected.length?`Выбрано: ${state.selected.length}`:'Ничего не выбрано';
 const old=$('baseFilter').value;
 $('baseFilter').innerHTML='<option value="">Любая основа</option>'+state.bases.map(b=>`<option value="${esc(b)}">${esc(b)}</option>`).join('');
 $('baseFilter').value=state.bases.includes(old)?old:'';
 const selected=new Set(state.selected.map(norm)), mode=$('mode').value, base=$('baseFilter').value;
 let list=state.mixes.filter(m=>(!base||m.base===base)&&(mode==='all'||(m.items.length>0&&m.items.every(x=>selected.has(norm(x))))));
 $('resultCount').textContent=list.length;
 $('mixList').innerHTML=list.length?list.map(m=>{let missing=m.items.filter(x=>!selected.has(norm(x)));return `<article class="mix-card"><div class="mix-top"><div class="mix-name">${m.items.map(esc).join(' + ')}</div></div><div class="mix-meta">${m.items.map(x=>`<span class="tag">${esc(x)}</span>`).join('')}${m.base?`<span class="tag base">${esc(m.base)}</span>`:''}</div>${mode==='all'&&missing.length?`<div class="missing">Не хватает: ${missing.map(esc).join(', ')}</div>`:''}<select class="base-picker" data-base-for="${m.id}"><option value="">Без основы</option>${state.bases.map(b=>`<option ${m.base===b?'selected':''} value="${esc(b)}">${esc(b)}</option>`).join('')}</select><div class="card-actions"><button data-delete="${m.id}">Удалить</button></div></article>`}).join(''):'<div class="empty">Ничего не найдено.<br>Отметь вкусы, которые есть в наличии, или загрузи миксы.</div>';
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('openImport').onclick=()=>$('importDialog').showModal();
$('importButton').onclick=()=>{let lines=$('importText').value.split(/\n|\r/).map(x=>x.trim()).filter(Boolean),added=0;for(let line of lines){let items=ingredients(line);if(!items.length)continue;let key=keyOf(items);if(state.mixes.some(m=>keyOf(m.items)===key))continue;state.mixes.push({id:crypto.randomUUID(),items,base:''});added++}$('importText').value='';$('importDialog').close();save();$('importStatus').textContent=`Добавлено: ${added}`};
$('inventoryChips').onclick=e=>{let b=e.target.closest('[data-ingredient]');if(!b)return;let v=b.dataset.ingredient;state.selected=state.selected.some(x=>norm(x)===norm(v))?state.selected.filter(x=>norm(x)!==norm(v)):[...state.selected,v];save()};
$('inventorySearch').oninput=render;
$('clearInventory').onclick=()=>{state.selected=[];save()};
$('selectAll').onclick=()=>{state.selected=allIngredients();save()};
$('mode').onchange=render;$('baseFilter').onchange=render;
$('mixList').onclick=e=>{let b=e.target.closest('[data-delete]');if(b){state.mixes=state.mixes.filter(m=>m.id!==b.dataset.delete);state.selected=state.selected.filter(x=>allIngredients().some(y=>norm(y)===norm(x)));save()}};
$('mixList').onchange=e=>{let s=e.target.closest('[data-base-for]');if(!s)return;let m=state.mixes.find(x=>x.id===s.dataset.baseFor);if(m){m.base=s.value;save()}};
$('tabBases').onclick=()=>$('basesDialog').showModal();
$('tabMixes').onclick=()=>$('basesDialog').close();
$('addBase').onclick=()=>{let v=$('newBase').value.trim();if(v&&!state.bases.some(x=>norm(x)===norm(v)))state.bases.push(v);$('newBase').value='';renderBases();render()};
function renderBases(){$('baseManage').innerHTML=state.bases.map(b=>`<div class="base-row"><span>${esc(b)}</span><button data-remove-base="${esc(b)}">Удалить</button></div>`).join('')||'<span class="hint">Основ пока нет.</span>'}
$('baseManage').onclick=e=>{let b=e.target.closest('[data-remove-base]');if(!b)return;let v=b.dataset.removeBase;state.bases=state.bases.filter(x=>x!==v);state.mixes.forEach(m=>{if(m.base===v)m.base=''});renderBases();save()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();renderBases();
