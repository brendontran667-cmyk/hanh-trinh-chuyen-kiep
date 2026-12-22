import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,getDoc,setDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {makeThumbnail,photoSrc,siteBytes,SITE_LIMIT,TEAM_LIMIT} from './team-photo.js?v=6.3';
const config=window.LUAN_HOI_FIREBASE_CONFIG||{},ready=config.apiKey&&config.apiKey!=='REPLACE_ME';
const $=s=>document.querySelector(s),login=$('#login'),editor=$('#editor'),authMsg=$('#auth-message'),saveMsg=$('#save-message');
function notice(el,message,kind='info'){el.textContent=message;el.dataset.kind=kind}
if(!ready){notice(authMsg,'Cần điền Firebase Web App config trong js/firebase-client-config.js.','error');$('#sign-in').disabled=true}
else{
 const app=initializeApp(config),auth=getAuth(app),db=getFirestore(app),siteRef=doc(db,'public','site');
 const saveButton=$('#content-form button[type=submit]');
 let user=null,pending=0,saving=false,loaded=false,dirty=false,session=0,stockCleanup=()=>{};
 const fmt=n=>new Intl.NumberFormat('vi-VN').format(n)+'đ';
 function dashboard(d){const regular=d.price??350000,sale=d.salePrice;$('#kpi-price').textContent=fmt(Number.isSafeInteger(sale)&&sale>=0&&sale<regular?sale:regular);$('#kpi-team').textContent=Array.isArray(d.team)?d.team.length:0}
 function tab(name){document.querySelectorAll('[data-admin-view]').forEach(v=>v.hidden=v.dataset.adminView!==name);document.querySelectorAll('.admin-tabs [data-admin-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.adminTab===name)))}
 document.querySelectorAll('[data-admin-tab]').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.adminTab)));
 function controls(){saveButton.disabled=!loaded||pending>0||saving;$('#add-member').disabled=!loaded||saving||$('#members').children.length>=TEAM_LIMIT}
 function unsaved(){dirty=true;notice(saveMsg,'Có thay đổi chưa lưu. Bấm Lưu thay đổi để cập nhật website.');}
 function explainError(e){const c=e?.code;return c==='permission-denied'?'Tài khoản không có quyền ghi Firestore.':c==='unavailable'?'Mất kết nối Firebase. Kiểm tra mạng và thử lại.':c==='resource-exhausted'?'Firebase đã đạt giới hạn sử dụng.':c==='invalid-argument'?'Dữ liệu không hợp lệ hoặc vượt giới hạn dung lượng.':e?.message||'Vui lòng thử lại.'}
 onAuthStateChanged(auth,async u=>{
   stockCleanup();stockCleanup=()=>{};const sid=++session;user=u;loaded=false;dirty=false;pending=0;saving=false;controls();editor.hidden=true;
   if(!u){login.hidden=false;return}
   try {
     const token=await u.getIdTokenResult(true);if(sid!==session)return;
     if(token.claims.admin!==true){notice(authMsg,'Tài khoản chưa được cấp quyền admin.','error');await signOut(auth);return}
     login.hidden=true;editor.hidden=false;notice(saveMsg,'Đang tải nội dung…');
     const snap=await getDoc(siteRef);if(sid!==session)return;
     const d=snap.exists()?snap.data():{price:350000,salePrice:null,saleLabel:'',team:[]};
     $('#price').value=d.price??350000;$('#sale-price').value=d.salePrice??'';$('#sale-label').value=d.saleLabel??'';
     $('#members').replaceChildren();(Array.isArray(d.team)?d.team:[]).slice(0,TEAM_LIMIT).forEach(addRow);
     loaded=true;notice(saveMsg,'Nội dung hiện tại đã tải thành công.','success');controls();dashboard(d);tab('overview');
     import('./admin-stock-v7.js?v=7.0').then(m=>{if(sid===session)stockCleanup=m.initStock(db,u)}).catch(()=>{if(sid===session)notice($('#stock-message'),'Không tải được module kho. Vui lòng tải lại trang.','error')});
   }catch(e){if(sid!==session)return;notice(login.hidden?saveMsg:authMsg,'Không thể tải nội dung. '+explainError(e),'error')}
 });
 $('#sign-in').onclick=async()=>{notice(authMsg,'');$('#sign-in').disabled=true;try{await signInWithEmailAndPassword(auth,$('#email').value,$('#password').value)}catch(e){notice(authMsg,'Không đăng nhập được. Kiểm tra email, mật khẩu và Firebase Auth.','error')}finally{$('#sign-in').disabled=false}};
 $('#sign-out').onclick=()=>{if(saving||pending)return; if(!dirty||confirm('Có thay đổi chưa lưu. Anh có muốn đăng xuất không?'))signOut(auth)};
 function addRow(data={}){
   const node=$('#member-template').content.cloneNode(true),card=node.querySelector('.member'),img=card.querySelector('img'),status=card.querySelector('.photo-status'),picker=card.querySelector('.photo');
   card.querySelector('.name').value=data.name||'';card.querySelector('.role').value=data.role||'';card.querySelector('.bio').value=data.bio||'';
   card.dataset.photo=photoSrc(data.photo);card.dataset.photoDirty='false';
   function preview(){
     const src=card.dataset.photo;
     img.hidden=!src;
     if(src)img.src=src;else img.removeAttribute('src');
     card.querySelector('.clear-photo').disabled=!src;
   }
   img.onerror=()=>{img.hidden=true;notice(status,'Không đọc được ảnh cũ. Hãy chọn ảnh thay thế.','error')};
   preview();notice(status,card.dataset.photo?'Ảnh đã lưu.':'Chưa có ảnh.');
   card.querySelector('.remove').onclick=()=>{if(saving||picker.disabled)return;card.remove();unsaved();controls()};
   card.querySelector('.clear-photo').onclick=()=>{if(saving||picker.disabled)return;card.dataset.photo='';card.dataset.photoDirty='true';picker.value='';preview();notice(status,'Đã bỏ ảnh (chưa lưu).');unsaved()};
   picker.onchange=async e=>{
     const f=e.target.files[0];if(!f||saving)return;
     const sid=session;pending++;picker.disabled=true;controls();notice(status,'Đang xử lý ảnh…');
     try{
       const thumb=await makeThumbnail(f);
       if(sid!==session||!card.isConnected)return;
       card.dataset.photo=thumb;card.dataset.photoDirty='true';preview();
       notice(status,'Ảnh đã sẵn sàng — chưa lưu.','success');unsaved();
     }catch(err){if(sid===session&&card.isConnected){notice(status,err.message||'Không thể xử lý ảnh.','error');notice(saveMsg,'Ảnh chưa được thay đổi. Hãy chọn lại ảnh hợp lệ.','error')}}
     finally{picker.value='';picker.disabled=false;if(sid===session){pending--;controls()}}
   };
   $('#members').append(node);controls();
 }
 $('#add-member').onclick=()=>{if(loaded&&!saving&&$('#members').children.length<TEAM_LIMIT){addRow();unsaved();controls()}};
 $('#content-form').addEventListener('input',e=>{if(e.target.type!=='file'&&loaded&&!saving)unsaved()});
 $('#content-form').onsubmit=async e=>{
   e.preventDefault();if(!loaded||pending||saving||!user)return;
   const price=Number($('#price').value),saleRaw=$('#sale-price').value,salePrice=saleRaw?Number(saleRaw):null;
   if(!Number.isSafeInteger(price)||price<0||salePrice!==null&&(!Number.isSafeInteger(salePrice)||salePrice<0||salePrice>=price)){notice(saveMsg,'Giá khuyến mãi phải là số nguyên không âm và thấp hơn giá gốc.','error');return}
   const team=[...document.querySelectorAll('.member')].map(c=>({name:c.querySelector('.name').value.trim(),role:c.querySelector('.role').value.trim(),bio:c.querySelector('.bio').value.trim(),photo:c.dataset.photo||''}));
   if(team.length>TEAM_LIMIT||team.some(m=>!m.name||!m.role)){notice(saveMsg,'Kiểm tra họ tên, vị trí và số lượng thành viên (tối đa 30).','error');return}
   const content={price,salePrice,saleLabel:$('#sale-label').value.trim(),team};
   if(siteBytes(content)>SITE_LIMIT){notice(saveMsg,'Nội dung quá lớn. Hãy thay ảnh cũ bằng ảnh thu nhỏ mới.','error');return}
   const sid=session;saving=true;controls();
   const inputs=[...$('#content-form').querySelectorAll('input,textarea,button')].filter(x=>!x.disabled);inputs.forEach(x=>x.disabled=true);
   notice(saveMsg,'Đang lưu vào Firebase…');
   try{
     await setDoc(siteRef,{...content,updatedAt:serverTimestamp()});
     if(sid!==session)return;
     dirty=false;dashboard(content);
     document.querySelectorAll('.member').forEach(c=>{c.dataset.photoDirty='false';notice(c.querySelector('.photo-status'),c.dataset.photo?'Ảnh đã lưu lên website.':'Chưa có ảnh.','success')});
     notice(saveMsg,'Đã lưu thành công. Website sẽ cập nhật tự động.','success');
   }catch(err){if(sid===session)notice(saveMsg,'Lưu thất bại: '+explainError(err)+' Ảnh vẫn đang giữ trong bản chỉnh sửa.','error')}
   finally{if(sid===session){saving=false;inputs.forEach(x=>x.disabled=false);controls();document.querySelectorAll('.member').forEach(c=>c.querySelector('.clear-photo').disabled=!c.dataset.photo)}}
 };
 addEventListener('beforeunload',e=>{if(dirty||pending){e.preventDefault();e.returnValue=''}});
}
