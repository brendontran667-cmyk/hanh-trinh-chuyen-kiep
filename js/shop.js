/* Google Forms owns response validation and delivery to the private linked Sheet.
   No customer data, payment credentials, secrets, or order records live in GitHub. */
(() => {
  'use strict';
  const section = document.getElementById('dat-mua');
  if (!section) return;
  const quantity = section.querySelector('#shop-qty');
  const minus = section.querySelector('#shop-minus');
  const plus = section.querySelector('#shop-plus');
  const total = section.querySelector('#shop-total');
  const action = section.querySelector('#shop-order-action');
  const status = section.querySelector('#shop-status');
  const checkout = section.querySelector('#shop-checkout');
  const external = section.querySelector('#shop-new-tab');
  const close = section.querySelector('#shop-close');
  const iframe = section.querySelector('#shop-form');
  let price = Number(section.dataset.price) || 350000;
  window.addEventListener('luan-hoi-config', event => { const next=Number(event.detail?.price); if(Number.isFinite(next)&&next>=0){price=next;section.dataset.price=String(next);update()} });
  const formatMoney = new Intl.NumberFormat('vi-VN');
  const base = new URL(action.href);
  let opened = false;
  const valid = () => /^[1-9]\d*$/.test(quantity.value) &&
    Number.isSafeInteger(Number(quantity.value)) &&
    Number.isSafeInteger(Number(quantity.value) * price);
  const urlFor = (qty, embedded = false) => {
    const url = new URL(base.href);
    url.searchParams.set('entry.728270683', String(qty));
    if (embedded) url.searchParams.set('embedded', 'true');
    else url.searchParams.delete('embedded');
    return url.href;
  };
  function update() {
    const ok = valid();
    const qty = Number(quantity.value);
    minus.disabled = !ok || qty <= 1 || opened;
    plus.disabled = !ok || !Number.isSafeInteger((qty + 1) * price) || opened;
    action.setAttribute('aria-disabled', String(!ok || opened));
    status.textContent = !ok ? 'Vui lòng nhập số lượng nguyên từ 1 bộ trở lên.' : '';
    status.hidden = ok;
    total.textContent = ok ? formatMoney.format(qty * price) + 'đ' : '—';
    if (ok && !opened) action.href = urlFor(qty);
  }
  quantity.addEventListener('input', update);
  minus.addEventListener('click', () => {
    if (valid() && Number(quantity.value) > 1 && !opened) {
      quantity.value = String(Number(quantity.value) - 1); update();
    }
  });
  plus.addEventListener('click', () => {
    if (valid() && Number.isSafeInteger((Number(quantity.value) + 1) * price) && !opened) {
      quantity.value = String(Number(quantity.value) + 1); update();
    }
  });
  action.addEventListener('click', event => {
    if (!valid() || opened) { event.preventDefault(); quantity.focus(); return; }
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opened = true;
    quantity.readOnly = true;
    const qty = Number(quantity.value);
    external.href = urlFor(qty);
    iframe.src = urlFor(qty, true);
    checkout.hidden = false;
    action.setAttribute('aria-expanded', 'true');
    update();
    checkout.scrollIntoView({behavior: document.documentElement.classList.contains('m-paused') || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
    checkout.querySelector('h3').focus({preventScroll:true});
  });
  close.addEventListener('click', () => {
    if (!window.confirm('Đóng biểu mẫu? Thông tin chưa gửi có thể bị mất.')) return;
    opened = false;
    quantity.readOnly = false;
    iframe.removeAttribute('src');
    checkout.hidden = true;
    action.setAttribute('aria-expanded', 'false');
    update();
    action.focus();
  });
  update();
})();
