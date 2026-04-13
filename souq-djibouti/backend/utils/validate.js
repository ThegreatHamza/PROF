const DJIBOUTI_REGEX = /^(?:\+?253)?\s?([0-9]{2})\s?([0-9]{2})\s?([0-9]{2})\s?([0-9]{2})$/;

function formatDjiboutiPhone(input) {
  if (!input) return null;
  const sanitized = input.replace(/[^\d+]/g, '');
  const match = sanitized.match(DJIBOUTI_REGEX);
  if (!match) return null;
  return `+253 ${match[1]} ${match[2]} ${match[3]} ${match[4]}`;
}

function validateListingPayload(body) {
  const errors = [];
  if (!body.category) errors.push('Category is required');
  if (!body.title || body.title.length > 80) errors.push('Title is required and max 80 chars');
  if (!body.description || body.description.length > 500) errors.push('Description is required and max 500 chars');
  if (!body.location) errors.push('Location is required');

  const phone = formatDjiboutiPhone(body.phone);
  if (!phone) errors.push('Valid Djibouti phone required (+253 XX XX XX XX)');

  let whatsapp = null;
  if (body.whatsapp) {
    whatsapp = formatDjiboutiPhone(body.whatsapp);
    if (!whatsapp) errors.push('WhatsApp number is invalid');
  }

  return { errors, phone, whatsapp };
}

function parseExtraFields(extraFieldsRaw) {
  if (!extraFieldsRaw) return {};
  if (typeof extraFieldsRaw === 'object') return extraFieldsRaw;
  try {
    return JSON.parse(extraFieldsRaw);
  } catch {
    return {};
  }
}

module.exports = { formatDjiboutiPhone, validateListingPayload, parseExtraFields };
