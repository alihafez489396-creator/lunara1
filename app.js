// ضعي هنا مفتاح Web3Forms لاستقبال الطلبات على الإيميل
const ORDER_KEY = 'PUT_WEB3FORMS_KEY_HERE';
const PHONE = '201280329813', PRICE = 3990;
const $ = id => document.getElementById(id);
let items = [], color;
try { items = JSON.parse(localStorage.getItem('lunara')) || []; } catch (e) {}

function render() {
  $('count').textContent = items.length;
  $('items').innerHTML = items.map((x, i) => `<div class="item"><span>${x.n} - ${x.s}</span><button class="x" type="button" onclick="removeItem(${i})">×</button></div>`).join('') || '<p>السلة فاضية</p>';
  $('total').textContent = 'الإجمالي: ' + items.length * PRICE + ' جنيه';
  try { localStorage.setItem('lunara', JSON.stringify(items)); } catch (e) {}
}
function removeItem(i) { items.splice(i, 1); render(); }
function pick(b) {
  b.parentNode.querySelectorAll('button').forEach(x => x.classList.remove('on'));
  b.classList.add('on');
}
function add(b) {
  const card = b.closest('.card'), size = card.querySelector('.sz .on');
  if (!size) return alert('اختاري المقاس الأول');
  items.push({ n: card.dataset.n, s: size.textContent });
  render(); $('cart').showModal();
}
$('order').onsubmit = async e => {
  e.preventDefault();
  const msg = $('msg');
  if (!items.length) return msg.textContent = 'ضيفي جاكيت للسلة الأول';
  const f = Object.fromEntries(new FormData(e.target));
  const text = `طلب جديد LUNARA\n${items.map(x => `- ${x.n} مقاس ${x.s}`).join('\n')}\nالإجمالي: ${items.length * PRICE} جنيه + الشحن\nالاسم: ${f.name}\nالموبايل: ${f.phone}\nالمحافظة: ${f.gov}\nالعنوان: ${f.address}\nالدفع: ${f.pay}`;
  if (e.submitter.value === 'wa') { location.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`; return; }
  msg.textContent = 'جاري إرسال الطلب...';
  e.submitter.disabled = true;
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: ORDER_KEY, subject: 'طلب جديد LUNARA', message: text }) });
    if (!(await r.json()).success) throw 0;
    items = []; render(); e.target.reset();
    msg.textContent = 'تم استلام طلبك، هنكلمك للتأكيد.';
  } catch (err) { msg.textContent = 'الطلب ما اتبعتش. استخدمي زرار الواتساب.'; }
  e.submitter.disabled = false;
};
function openTry(b) {
  const card = b.closest('.card');
  color = card.dataset.k;
  $('tt').textContent = 'تجربة ' + card.dataset.n;
  $('res').hidden = true; $('st').textContent = '';
  $('tryon').showModal();
}
async function shrink(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1280 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = img.width * k; c.height = img.height * k;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85);
}
async function runTry() {
  const file = $('photo').files[0], st = $('st');
  if (!file) return st.textContent = 'اختاري صورة الأول';
  $('go').disabled = true; $('res').hidden = true;
  st.textContent = 'جاري تلبيس الجاكيت، استني شوية...';
  try {
    const r = await fetch('/api/tryon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ color, photo: await shrink(file) }) });
    const d = await r.json();
    if (!r.ok) throw 0;
    $('res').src = d.url; $('res').hidden = false; st.textContent = '';
  } catch (e) { st.textContent = 'التجربة ما نجحتش. جربي صورة أوضح أو حاولي بعد شوية.'; }
  $('go').disabled = false;
}
render();
