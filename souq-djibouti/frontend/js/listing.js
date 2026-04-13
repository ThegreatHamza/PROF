async function loadListing() {
  const id = window.location.pathname.split('/').pop();
  const res = await fetch(`/api/listings/${id}`);
  if (!res.ok) return;

  const item = await res.json();
  document.title = `${item.title} | PLACERAMBO`;
  document.querySelector('meta[name="description"]').setAttribute('content', item.description.slice(0, 160));
  document.querySelector('meta[property="og:title"]').setAttribute('content', item.title);
  document.querySelector('meta[property="og:description"]').setAttribute('content', item.description.slice(0, 160));
  document.querySelector('meta[property="og:image"]').setAttribute('content', item.images[0]);

  document.getElementById('crumbCategory').textContent = item.category;
  document.getElementById('crumbTitle').textContent = item.title;
  document.getElementById('mainImage').src = item.images[0];
  document.getElementById('thumbs').innerHTML = item.images
    .map((src) => `<img src="${src}" alt="thumb" onclick="document.getElementById('mainImage').src='${src}'">`)
    .join('');

  document.getElementById('title').textContent = item.title;
  document.getElementById('price').textContent = item.price ? `${item.price.toLocaleString()} DJF` : 'Contact for price';
  document.getElementById('location').textContent = item.location;
  document.getElementById('date').textContent = window.App.timeAgo(item.createdAt);
  document.getElementById('desc').textContent = item.description;
  document.getElementById('meta').textContent = `Category: ${item.category} | Condition: ${item.condition || 'N/A'} | Reference ID: ${item._id}`;
  document.getElementById('views').textContent = `Viewed ${item.views} times`;

  document.getElementById('callBtn').href = `tel:${item.phone.replace(/\s/g, '')}`;
  document.getElementById('waBtn').href = window.App.buildWhatsappLink(item.whatsapp || item.phone, item.title);

  if (item.expired) {
    document.getElementById('expired').style.display = 'block';
    document.getElementById('repostBtn').onclick = async () => {
      const repostRes = await fetch(`/api/listings/${item._id}/repost`, { method: 'POST' });
      const repost = await repostRes.json();
      if (repost.listing?._id) window.location.href = `/listing/${repost.listing._id}`;
    };
  }

  document.getElementById('shareBtn').onclick = async () => {
    if (navigator.share) return navigator.share({ title: item.title, text: item.description, url: window.location.href });
    await navigator.clipboard.writeText(window.location.href);
    alert('Link copied to clipboard');
  };

  const simRes = await fetch(`/api/listings?category=${item.category}&limit=4`);
  const simData = await simRes.json();
  document.getElementById('similar').innerHTML = simData.items
    .filter((x) => x._id !== item._id)
    .map((x) => window.App.renderListingCard(x))
    .join('');

  const reportModal = document.getElementById('reportModal');
  document.getElementById('reportLink').onclick = (e) => {
    e.preventDefault();
    reportModal.classList.add('open');
  };
  document.getElementById('closeReportModal').onclick = () => reportModal.classList.remove('open');
  document.getElementById('reportForm').onsubmit = async (e) => {
    e.preventDefault();
    const reason = document.getElementById('reportReason').value;
    await fetch(`/api/listings/${item._id}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason })
    });
    reportModal.classList.remove('open');
    alert('Report submitted. Thank you.');
  };
}

document.addEventListener('DOMContentLoaded', loadListing);
