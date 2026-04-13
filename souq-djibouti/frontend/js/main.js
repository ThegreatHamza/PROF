const API = '/api';
const CATEGORIES = [
  ['cars', '🚗 Cars & Vehicles'],
  ['realestate', '🏠 Real Estate (Buy/Rent)'],
  ['furniture', '🛋️ Furniture & Home'],
  ['books', '📚 Books & Education'],
  ['jobs', '💼 Job Offers'],
  ['electronics', '📱 Electronics'],
  ['fashion', '👗 Clothing & Fashion'],
  ['other', '🔧 Services & Other']
];

function escapeHtml(v) {
  return String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function timeAgo(date) {
  const diffH = Math.floor((Date.now() - new Date(date).getTime()) / 3600000);
  if (diffH < 1) return 'just now';
  if (diffH < 24) return `${diffH} hours ago`;
  return `${Math.floor(diffH / 24)} days ago`;
}

function buildWhatsappLink(number, title) {
  const phone = (number || '').replace(/\D/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(`Hello, I saw your listing on Souq Djibouti: ${title}`)}`;
}

function renderListingCard(item, query = '') {
  const created = new Date(item.createdAt);
  const isNew = Date.now() - created.getTime() < 24 * 3600000;
  const safeTitle = escapeHtml(item.title);
  const highlighted = query
    ? safeTitle.replace(new RegExp(`(${escapeHtml(query)})`, 'ig'), '<mark>$1</mark>')
    : safeTitle;

  return `<article class="card">
    <a href="/listing/${item._id}" aria-label="Open ${safeTitle}">
      <div style="position:relative">
        <img class="listing-img" loading="lazy" src="${item.images[0]}" alt="${safeTitle}">
        <span class="badge" style="position:absolute;left:8px;top:8px">${escapeHtml(item.category)}</span>
        ${isNew ? '<span class="badge new" style="position:absolute;right:8px;top:8px">NEW</span>' : ''}
      </div>
      <div class="pad">
        <strong class="line-clamp">${highlighted}</strong>
        <div class="price">${item.price ? `${item.price.toLocaleString()} DJF` : 'Price on request'}</div>
        <div class="meta">${escapeHtml(item.location)} · ${timeAgo(item.createdAt)}</div>
        <div class="contact-row">
          <small>${escapeHtml(item.phone)}</small>
          <a class="whatsapp" href="${buildWhatsappLink(item.whatsapp || item.phone, item.title)}" aria-label="WhatsApp">💬</a>
        </div>
      </div>
    </a>
  </article>`;
}

function skeletonCards(count = 8) {
  return Array.from({ length: count }, () => '<article class="card pad"><div class="skeleton sk-img"></div><div class="skeleton sk-line"></div><div class="skeleton sk-line short"></div></article>').join('');
}

async function loadHomeListings(category = 'all') {
  const endpoint = category === 'all' ? `${API}/listings?limit=20` : `${API}/listings?category=${category}&limit=20`;
  const wrap = document.getElementById('listings');
  wrap.innerHTML = skeletonCards(8);
  const res = await fetch(endpoint);
  const data = await res.json();
  wrap.innerHTML = data.items.length ? data.items.map((item) => renderListingCard(item)).join('') : '<p>No listings yet.</p>';
}

function buildCategoryCards() {
  const wrap = document.getElementById('categories');
  if (!wrap) return;
  wrap.innerHTML = CATEGORIES.map(([slug, label]) => `<a class="card pad" href="/category/${slug}"><h3>${label}</h3><small class="meta">Explore category</small></a>`).join('');
}

function initLanguageToggle() {
  const btn = document.getElementById('langToggle');
  if (!btn) return;
  let lang = 'fr';
  btn.addEventListener('click', () => {
    lang = lang === 'fr' ? 'ar' : 'fr';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    btn.textContent = lang === 'fr' ? 'FR | عربي' : 'عربي | FR';
    const t = window.I18N[lang];
    document.querySelector('[data-i18n="buySell"]')?.replaceChildren(document.createTextNode(t.buySell));
    document.querySelector('[data-i18n="free"]')?.replaceChildren(document.createTextNode(t.free));
    document.querySelector('[data-i18n="latest"]')?.replaceChildren(document.createTextNode(t.latest));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  buildCategoryCards();
  initLanguageToggle();
  const list = document.getElementById('listings');
  if (!list) return;
  loadHomeListings('all');
  document.querySelectorAll('[data-cat]').forEach((tab) => {
    tab.addEventListener('click', () => loadHomeListings(tab.dataset.cat));
  });
});

window.App = { renderListingCard, timeAgo, buildWhatsappLink, skeletonCards };
