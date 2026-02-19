const CITY_KEYWORDS = [
  { regex: /accra/i, city: 'Accra' },
  { regex: /tema/i, city: 'Tema' },
  { regex: /kumasi/i, city: 'Kumasi' }
];

const TYPE_KEYWORDS = [
  { regex: /apartment|flat/i, type: 'apartment' },
  { regex: /townhouse/i, type: 'townhouse' },
  { regex: /villa|house/i, type: 'villa' }
];

export function isPropertyIntent(message = '') {
  return /property|home|house|apartment|villa|bedroom|rent|buy|listing|schedule/i.test(message);
}

export function extractFiltersFromMessage(message = '') {
  const filters = {};

  for (const { regex, city } of CITY_KEYWORDS) {
    if (regex.test(message)) {
      filters.city = city;
      break;
    }
  }

  for (const { regex, type } of TYPE_KEYWORDS) {
    if (regex.test(message)) {
      filters.propertyType = type;
      break;
    }
  }

  const bedroomsMatch = message.match(/(\d+)\s*(bed|bedroom|bd)/i);
  if (bedroomsMatch) {
    filters.minBedrooms = Number(bedroomsMatch[1]);
  }

  const priceMatch = message.match(/(\d+[\d,]*)(?:\s*)(k|thousand|m|million)?/i);
  if (priceMatch) {
    let value = Number(priceMatch[1].replace(/,/g, ''));
    const multiplier = priceMatch[2]?.toLowerCase();
    if (multiplier === 'k' || multiplier === 'thousand') {
      value *= 1000;
    } else if (multiplier === 'm' || multiplier === 'million') {
      value *= 1000000;
    }
    filters.maxPrice = value;
  }

  if (/rent|lease/i.test(message)) {
    filters.availability = 'for-rent';
  }
  if (/buy|purchase|sale/i.test(message)) {
    filters.availability = 'for-sale';
  }

  return filters;
}
