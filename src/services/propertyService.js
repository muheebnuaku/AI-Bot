import { properties } from '../data/properties.js';

function matchesText(value, searchTerm) {
  if (!value || !searchTerm) return true;
  return value.toLowerCase().includes(searchTerm.toLowerCase());
}

export function searchProperties({
  city,
  neighborhood,
  minPrice,
  maxPrice,
  minBedrooms,
  propertyType,
  availability
} = {}) {
  return properties.filter((property) => {
    if (city && !matchesText(property.location.city, city)) return false;
    if (neighborhood && !matchesText(property.location.neighborhood, neighborhood)) return false;

    const askingPrice = property.availability === 'for-rent' ? property.rentUsd : property.priceUsd;
    if (minPrice && askingPrice < minPrice) return false;
    if (maxPrice && askingPrice > maxPrice) return false;

    if (minBedrooms && property.bedrooms < minBedrooms) return false;
    if (propertyType && property.type !== propertyType.toLowerCase()) return false;
    if (availability && property.availability !== availability) return false;

    return true;
  });
}

export function getFeaturedProperties(limit = 3) {
  return properties.slice(0, limit);
}

export function formatPropertySummary(property) {
  if (!property) return '';
  const priceValue = property.availability === 'for-rent' ? property.rentUsd : property.priceUsd;
  const priceLabel = property.availability === 'for-rent' ? 'per month' : '';

  return [
    `${property.title} (${property.location.neighborhood}, ${property.location.city})`,
    `${property.bedrooms} bed • ${property.bathrooms} bath • ${property.areaSqFt} sqft`,
    `USD ${priceValue.toLocaleString()} ${priceLabel}`,
    property.amenities?.length ? `Highlights: ${property.amenities.slice(0, 3).join(', ')}` : '',
    `Ref: ${property.id}`
  ]
    .filter(Boolean)
    .join('\n');
}
