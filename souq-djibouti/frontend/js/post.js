function byId(id) { return document.getElementById(id); }

const category = byId('category');
const extraWrap = byId('extraFields');
const photosInput = byId('photos');
const preview = byId('preview');
const djRegex = /^(?:\+?253)?\s?([0-9]{2})\s?([0-9]{2})\s?([0-9]{2})\s?([0-9]{2})$/;

const extraTemplates = {
  cars: `<div class="field"><label>Make</label><input name="make"></div><div class="field"><label>Model</label><input name="model"></div><div class="field"><label>Year</label><input type="number" min="1980" max="2025" name="year"></div><div class="field"><label>Mileage (km)</label><input type="number" name="mileage"></div><div class="field"><label>Fuel type</label><select name="fuelType"><option>Petrol</option><option>Diesel</option><option>Hybrid</option><option>Electric</option></select></div><div class="field"><label>Transmission</label><select name="transmission"><option>Manual</option><option>Automatic</option></select></div>`,
  realestate: `<div class="field"><label>Listing type</label><select name="listingType"><option>For Sale</option><option>For Rent</option></select></div><div class="field"><label>Property type</label><select name="propertyType"><option>Apartment</option><option>Villa</option><option>Office</option><option>Land</option><option>Room</option></select></div><div class="field"><label>Surface area (m²)</label><input type="number" name="surface"></div><div class="field"><label>Rooms</label><select name="rooms"><option>Studio</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5+</option></select></div><div class="field"><label>Rent period</label><select name="rentPeriod"><option>Monthly</option><option>Yearly</option></select></div><div class="field"><label>Furnished</label><select name="furnished"><option>Yes</option><option>No</option><option>Partially</option></select></div>`,
  jobs: `<div class="field"><label>Job title</label><input name="jobTitle"></div><div class="field"><label>Company name</label><input name="company"></div><div class="field"><label>Job type</label><select name="jobType"><option>Full-time</option><option>Part-time</option><option>Freelance</option><option>Internship</option></select></div><div class="field"><label>Sector</label><select name="sector"><option>Logistics</option><option>Port & Maritime</option><option>NGO/UN</option><option>Hospitality</option><option>Finance</option><option>IT</option><option>Education</option><option>Health</option><option>Construction</option><option>Other</option></select></div><div class="field"><label>Salary</label><input name="salary"></div><div class="field"><label>Application method</label><select name="applicationMethod"><option>Call</option><option>WhatsApp</option><option>Email</option></select></div><div class="field"><label>Email</label><input type="email" name="email"></div>`,
  electronics: `<div class="field"><label>Brand</label><input name="brand"></div><div class="field"><label>Model</label><input name="model"></div><div class="field"><label>Storage/Specs</label><input name="specs"></div><div class="field"><label>Includes accessories?</label><select name="accessories"><option>Yes</option><option>No</option></select></div>`
};

category?.addEventListener('change', () => {
  extraWrap.innerHTML = extraTemplates[category.value] || '';
});

function formatDjiboutiPhone(value) {
  const match = (value || '').replace(/[^\d+]/g, '').match(djRegex);
  if (!match) return null;
  return `+253 ${match[1]} ${match[2]} ${match[3]} ${match[4]}`;
}

async function compressFiles(files) {
  const out = [];
  for (const file of files.slice(0, 5)) {
    if (window.imageCompression) {
      const compressed = await window.imageCompression(file, {
        maxSizeMB: 1,
        maxWidthOrHeight: 1600,
        useWebWorker: true
      });
      out.push(new File([compressed], file.name, { type: compressed.type || file.type }));
    } else {
      out.push(file);
    }
  }
  return out;
}

photosInput?.addEventListener('change', async () => {
  preview.innerHTML = '';
  const compressedFiles = await compressFiles(Array.from(photosInput.files));
  compressedFiles.forEach((file) => {
    const img = document.createElement('img');
    img.src = URL.createObjectURL(file);
    preview.appendChild(img);
  });
  photosInput._compressedFiles = compressedFiles;
});

['title', 'description'].forEach((field) => {
  const input = byId(field);
  const counter = byId(`${field}Counter`);
  input?.addEventListener('input', () => {
    counter.textContent = `${input.value.length}/${input.maxLength}`;
  });
});

['phone', 'whatsapp'].forEach((name) => {
  const input = document.querySelector(`[name="${name}"]`);
  input?.addEventListener('blur', () => {
    if (!input.value) return;
    const formatted = formatDjiboutiPhone(input.value);
    if (formatted) input.value = formatted;
  });
});

byId('postForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const data = new FormData(form);

  const extraFields = {};
  extraWrap.querySelectorAll('input, select').forEach((el) => {
    if (el.name && el.value) extraFields[el.name] = el.value;
  });
  data.set('extraFields', JSON.stringify(extraFields));

  if (photosInput?._compressedFiles?.length) {
    data.delete('images');
    photosInput._compressedFiles.forEach((f) => data.append('images', f));
  }

  const progress = byId('progressBar');
  progress.value = 10;

  const xhr = new XMLHttpRequest();
  xhr.open('POST', '/api/listings');
  xhr.upload.onprogress = (event) => {
    if (event.lengthComputable) progress.value = Math.round((event.loaded / event.total) * 100);
  };

  xhr.onload = () => {
    const payload = JSON.parse(xhr.responseText || '{}');
    if (xhr.status >= 400) {
      byId('result').textContent = (payload.errors || [payload.error || 'Unable to post ad']).join(', ');
      return;
    }

    byId('result').innerHTML = `✅ Ad published. <a href="/listing/${payload.listing._id}">Open listing preview</a>`;
    form.reset();
    preview.innerHTML = '';
    progress.value = 0;
  };
  xhr.send(data);
});
