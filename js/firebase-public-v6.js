import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getFirestore,doc,getDoc} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const config=window.LUAN_HOI_FIREBASE_CONFIG;
if(config?.apiKey&&config.apiKey!=='REPLACE_ME'){
 const db=getFirestore(initializeApp(config));
 getDoc(doc(db,'public','site')).then(s=>{
  if(!s.exists())return;
  const d=s.data(),fmt=n=>new Intl.NumberFormat('vi-VN').format(n)+'đ';
  const regular=Number.isSafeInteger(d.price)&&d.price>=0?d.price:350000;
  const price=Number.isSafeInteger(d.salePrice)&&d.salePrice>=0&&d.salePrice<regular?d.salePrice:regular;
  document.querySelectorAll('[data-price]').forEach(el=>el.textContent=fmt(price));
  document.querySelectorAll('[data-original-price]').forEach(el=>{el.hidden=price>=regular;el.textContent=fmt(regular)});
  document.querySelectorAll('[data-sale-label]').forEach(el=>{el.hidden=price>=regular;el.textContent=d.saleLabel||'Ưu đãi'});
  window.dispatchEvent(new CustomEvent('luan-hoi-config',{detail:{price}}));
  const grid=document.querySelector('#team-grid');
  if(!grid||!Array.isArray(d.team)||!d.team.length)return;
  const fragment=document.createDocumentFragment();
  for(const m of d.team.slice(0,30)){
   const card=document.createElement('article');card.className='team-card';
   const avatar=document.createElement('div');avatar.className='team-avatar';
   if(m.photo){const img=document.createElement('img');img.src=m.photo;img.alt='Ảnh '+String(m.name||'thành viên');img.width=76;img.height=76;img.loading='lazy';img.decoding='async';avatar.append(img)}
   else avatar.textContent=String(m.name||'LH').trim().split(/\s+/).map(x=>x[0]).slice(-2).join('');
   const info=document.createElement('div');info.className='team-info';
   const role=document.createElement('span');role.className='team-role';role.textContent=m.role||'';
   const title=document.createElement('h3');title.textContent=m.name||'';
   const bio=document.createElement('p');bio.textContent=m.bio||'';
   info.append(role,title,bio);card.append(avatar,info);fragment.append(card);
  }
  grid.replaceChildren(fragment);
 }).catch(()=>{});
}
