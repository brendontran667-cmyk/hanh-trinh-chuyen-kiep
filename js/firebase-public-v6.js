import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getFirestore,doc,onSnapshot} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {photoSrc} from './team-photo.js?v=6.3';
const config=window.LUAN_HOI_FIREBASE_CONFIG;
if(config?.apiKey&&config.apiKey!=='REPLACE_ME'){
 const db=getFirestore(initializeApp(config));
 let lastTeam=null,lastPrice=null;
 const fmt=n=>new Intl.NumberFormat('vi-VN').format(n)+'đ';
 const initials=name=>String(name||'LH').trim().split(/\s+/).filter(Boolean).map(x=>x[0]).slice(-2).join('')||'LH';
 onSnapshot(doc(db,'public','site'),s=>{
  if(!s.exists())return;
  const d=s.data();
  const regular=Number.isSafeInteger(d.price)&&d.price>=0?d.price:350000;
  const price=Number.isSafeInteger(d.salePrice)&&d.salePrice>=0&&d.salePrice<regular?d.salePrice:regular;
  const priceKey=JSON.stringify([regular,price,d.saleLabel]);
  if(lastPrice!==priceKey){
   lastPrice=priceKey;
   document.querySelectorAll('[data-price]').forEach(el=>el.textContent=fmt(price));
   document.querySelectorAll('[data-original-price]').forEach(el=>{el.hidden=price>=regular;el.textContent=fmt(regular)});
   document.querySelectorAll('[data-sale-label]').forEach(el=>{el.hidden=price>=regular;el.textContent=d.saleLabel||'Ưu đãi'});
   window.dispatchEvent(new CustomEvent('luan-hoi-config',{detail:{price}}));
  }
  const grid=document.querySelector('#team-grid');
  if(!grid||!Array.isArray(d.team))return;
  const team=d.team.slice(0,30),signature=JSON.stringify(team);
  if(lastTeam===signature)return;lastTeam=signature;
  const fragment=document.createDocumentFragment();
  for(const m of team){
   if(!m||typeof m!=='object')continue;
   const card=document.createElement('article');card.className='team-card';
   const avatar=document.createElement('div');avatar.className='team-avatar';avatar.textContent=initials(m.name);
   const src=photoSrc(m.photo);
   if(src){
    const img=document.createElement('img');
    img.alt='Ảnh '+String(m.name||'thành viên');img.width=76;img.height=76;img.loading='eager';img.decoding='async';img.hidden=true;
    img.addEventListener('load',()=>{avatar.textContent='';avatar.append(img);img.hidden=false},{once:true});
    img.addEventListener('error',()=>img.remove(),{once:true});
    avatar.append(img);img.src=src;
   }
   const info=document.createElement('div');info.className='team-info';
   const role=document.createElement('span');role.className='team-role';role.textContent=m.role||'';
   const title=document.createElement('h3');title.textContent=m.name||'';
   const bio=document.createElement('p');bio.textContent=m.bio||'';
   info.append(role,title,bio);card.append(avatar,info);fragment.append(card);
  }
  grid.replaceChildren(fragment);
 },err=>console.warn('Không thể đồng bộ nội dung Luân Hồi:',err.code||err.message));
}
