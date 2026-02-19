import { searchProperties, formatPropertySummary } from '../services/propertyService.js';

function parseNumber(value) {
  if (value === undefined) return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

export function handlePropertySearch(req, res) {
  const filters = {
    city: req.query.city,
    neighborhood: req.query.neighborhood,
    minPrice: parseNumber(req.query.minPrice),
    maxPrice: parseNumber(req.query.maxPrice),
    minBedrooms: parseNumber(req.query.minBedrooms),
    propertyType: req.query.propertyType,
    availability: req.query.availability
  };

  const results = searchProperties(filters);
  res.json({
    count: results.length,
    results: results.map((property) => ({
      ...property,
      summary: formatPropertySummary(property)
    }))
  });
}
