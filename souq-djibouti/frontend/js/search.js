function setQueryFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  document.getElementById('query').value = q;
  document.getElementById('searchCategory').value = category;
  return { q, category };
}

async function runSearch() {
  const { q, category } = setQueryFromUrl();
  const wrap = document.getElementById('results');
  wrap.innerHTML = window.App.skeletonCards(8);

  const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}&limit=20`);
  const data = await res.json();

  document.getElementById('count').textContent = `Found ${data.total} results for "${q}"`;
  if (!data.items.length) {
    wrap.innerHTML = `<div class="card pad"><p>${window.I18N.fr.noResults}</p><a href="/post" class="btn">Post this item for sale</a></div>`;
    return;
  }

  wrap.innerHTML = data.items.map((item) => window.App.renderListingCard(item, q)).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('query').value.trim();
    const category = document.getElementById('searchCategory').value;
    window.location.href = `/search?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`;
  });

  runSearch();
});
