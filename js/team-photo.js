// Public profile photos are small thumbnails stored in the existing Firestore document.
// 30 x 24,000 characters leaves ample space under the document size limit.
export const PHOTO_LIMIT = 24000;
export const SITE_LIMIT = 820000;
export const TEAM_LIMIT = 30;
const DATA_PHOTO = /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/;
export function photoSrc(value) {
  if(typeof value !== 'string' || !value) return '';
  if(DATA_PHOTO.test(value) && value.length <= PHOTO_LIMIT) return value;
  try { const u = new URL(value); if(u.protocol === 'https:') return u.href; } catch {}
  return '';
}
export async function makeThumbnail(file) {
  if(!file || !/^(image\/(jpeg|png|webp|avif|heic|heif))$/i.test(file.type))
    throw new Error('Chọn ảnh JPG, PNG, WebP hoặc AVIF (HEIC nếu trình duyệt hỗ trợ).');
  if(file.size > 20*1024*1024) throw new Error('Ảnh gốc tối đa 20 MB.');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((resolve,reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Không đọc được ảnh. Hãy chuyển ảnh sang JPG hoặc PNG.'));
      img.src = url;
    });
    const w = img.naturalWidth, h = img.naturalHeight;
    if(!w || !h) throw new Error('Ảnh không hợp lệ.');
    const side = Math.min(w,h), sx = (w-side)/2, sy = (h-side)/2;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if(!ctx) throw new Error('Trình duyệt không thể xử lý ảnh.');
    for(const size of [320,256,200,160,128]) {
      canvas.width = canvas.height = size;
      // Keep logos with transparent backgrounds legible on the website's cream palette.
      ctx.fillStyle = '#f5edd9';
      ctx.fillRect(0,0,size,size);
      ctx.drawImage(img,sx,sy,side,side,0,0,size,size);
      for(const quality of [.88,.76,.64,.52]) {
        let data = canvas.toDataURL('image/webp', quality);
        if(!data.startsWith('data:image/webp;')) data = canvas.toDataURL('image/jpeg', quality);
        if(DATA_PHOTO.test(data) && data.length <= PHOTO_LIMIT) return data;
      }
    }
    throw new Error('Không thể nén ảnh đến dung lượng phù hợp. Hãy chọn ảnh nhỏ hơn.');
  } finally { URL.revokeObjectURL(url); }
}
export function siteBytes(value) {
  return new TextEncoder().encode(JSON.stringify(value)).length;
}
