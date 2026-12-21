/* Public content settings: update these values with the site admin/CMS before deployment. */
(() => {
  const config = window.LUAN_HOI_CONFIG || { price: 350000, salePrice: null, saleLabel: '' };
  const money = value => new Intl.NumberFormat('vi-VN').format(value) + 'đ';
  const active = Number(config.salePrice) > 0 && Number(config.salePrice) < Number(config.price) ? Number(config.salePrice) : Number(config.price);
  document.querySelectorAll('[data-price]').forEach(el => el.textContent = money(active));
  document.querySelectorAll('[data-price-unit]').forEach(el => el.textContent = '/ bộ');
  document.querySelectorAll('[data-original-price]').forEach(el => { if(active < Number(config.price)){el.hidden=false;el.textContent=money(config.price)} });
  document.querySelectorAll('[data-sale-label]').forEach(el => {el.hidden=!(active<Number(config.price));el.textContent=config.saleLabel||'Ưu đãi đặc biệt'});
  const shop = document.getElementById('dat-mua'); if(shop) shop.dataset.price = String(active);
  const p = document.querySelector('.shop-price'); if(p && active < Number(config.price)) p.classList.add('is-sale');
})();
