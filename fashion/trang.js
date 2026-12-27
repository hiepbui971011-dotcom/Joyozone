{
const $ = id => document.getElementById(id);
const an = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Bỏ dấu để gõ "ao dai" vẫn ra "áo dài"
const tron = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const NGAY = 864e5;
let mon = [], nhom = '';

// Lần lên video gần nhất tính tới lúc này; chưa lên video thì trả về 0
const lanCuoi = m => Math.max(0, ...(m.video || []).map(Date.parse).filter(t => t <= Date.now()));
const lanDau = m => Math.min(Infinity, ...(m.video || []).map(Date.parse));

// Lấy mã video từ link YouTube (Shorts, youtu.be hoặc watch?v=)
const maYT = u => String(u ?? '').match(/^https:\/\/(?:www\.)?(?:youtube\.com\/(?:shorts\/|watch\?v=)|youtu\.be\/)([\w-]{11})/)?.[1];

function moVideo(m) {
  $('hop-ten').textContent = m.ten;
  $('phim').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${maYT(m.xem)}?autoplay=1&playsinline=1&rel=0" title="${an(m.ten)}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  $('hop-mua').textContent = `Mua trên ${m.san || 'Shopee'}`;
  $('hop-mua').href = m.link;
  const noi = [['YouTube', m.xem], ['TikTok', m.tiktok], ['Facebook', m.facebook]].filter(([, u]) => /^https:\/\//.test(u));
  $('noi-khac').innerHTML = 'Mở trên ' + noi.map(([t, u]) => `<a href="${an(u)}" target="_blank" rel="noopener">${t}</a>`).join('');
  $('hop').showModal();
}

function ve() {
  const tu = tron($('o-tim').value).split(/\s+/).filter(Boolean);
  const ra = mon.filter(m => (!nhom || m.nhom === nhom) &&
    tu.every(t => tron([m.ma, m.ten, m.shop, m.mo_ta, m.nhom].join(' ')).includes(t)));
  const dangLoc = nhom || tu.length;
  $('ke').innerHTML = ra.map((m, i) => `<li class="mon${!i && !dangLoc ? ' dau' : ''}" id="${an(m.ma)}">
<a class="chinh" href="${an(/^https:\/\//.test(m.link) ? m.link : '#')}" target="_blank" rel="sponsored noopener">
<span class="anh"><img src="${an(m.anh)}" alt="${an(m.ten)}" ${i > 2 ? 'loading="lazy"' : ''}>
${Date.now() - lanCuoi(m) < 2 * NGAY ? '<span class="moi">Vừa lên video</span>' : ''}<span class="ma">${an(m.ma)}</span></span>
<h2 class="ten">${an(m.ten)}</h2><p class="shop">Shop ${an(m.shop)}</p><p class="mo">${an(m.mo_ta)}</p>
<span class="nut">Mua trên ${an(m.san || 'Shopee')}</span></a>
${maYT(m.xem) ? `<button type="button" class="xem" data-xem="${an(m.ma)}" aria-label="Xem video ${an(m.ten)}">Xem video</button>` : ''}</li>`).join('');
  $('trong').hidden = ra.length > 0;
}

function veLoc() {
  const ds = [...new Set(mon.map(m => m.nhom).filter(Boolean))].sort();
  $('loc').hidden = ds.length < 2;
  $('loc').innerHTML = ['', ...ds].map(n =>
    `<button type="button" data-n="${an(n)}" aria-pressed="${n === nhom}">${an(n || 'Tất cả')}</button>`).join('');
}

// Link dạng .../#F006 mở trang và chỉ thẳng vào món đó
function toiMon() {
  const li = $(decodeURIComponent(location.hash.slice(1)).toUpperCase());
  document.querySelectorAll('.chon').forEach(e => e.classList.remove('chon'));
  if (li?.classList.contains('mon')) { li.classList.add('chon'); li.scrollIntoView({ block: 'center' }); }
}

$('o-tim').addEventListener('input', ve);
$('loc').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) { nhom = b.dataset.n; veLoc(); ve(); }
});
$('ke').addEventListener('click', e => {
  const b = e.target.closest('[data-xem]');
  if (b) moVideo(mon.find(m => m.ma === b.dataset.xem));
});
$('dong').addEventListener('click', () => $('hop').close());
$('hop').addEventListener('click', e => { if (e.target === $('hop')) $('hop').close(); });
$('hop').addEventListener('close', () => { $('phim').innerHTML = ''; }); // dừng tiếng khi đóng
addEventListener('hashchange', toiMon);

fetch('san_pham.json', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(ds => {
    mon = ds.sort((a, b) => lanCuoi(b) - lanCuoi(a) || lanDau(a) - lanDau(b));
    veLoc(); ve(); toiMon();
  })
  .catch(() => { $('trong').textContent = 'Chưa tải được danh sách món. Bạn tải lại trang giúp mình nhé.'; $('trong').hidden = false; });
}
