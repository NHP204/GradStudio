// Đọc catalogue (docs/api/02-catalogue.md). Câu SQL cố định, không nhận dữ liệu của request.
import { query } from './pool.js';

/**
 * Toàn bộ catalogue theo thứ tự hiển thị (cột position), đúng dạng câu trả lời của GET /api/catalogue.
 */
export async function loadCatalogue() {
  const [services, packages, samples, extras, reviews] = await Promise.all([
    query(
      `SELECT id, name, shoot_types AS "shootTypes", from_price AS "fromPrice", price_unit AS "priceUnit",
              description, image_src AS "imageSrc", image_alt AS "imageAlt"
         FROM services
        ORDER BY position`,
    ),
    query(
      `SELECT id, service_id AS "serviceId", name, duration_minutes AS "durationMinutes",
              edited_photos AS "editedPhotos", price, price_unit AS "priceUnit", description
         FROM packages
        ORDER BY service_id, position`,
    ),
    query(
      `SELECT id, service_id AS "serviceId", src, alt
         FROM samples
        ORDER BY service_id, position`,
    ),
    query(
      `SELECT id, name, description, minutes_before AS "minutesBefore"
         FROM extras
        ORDER BY position`,
    ),
    query(
      `SELECT id, author, service_id AS "serviceId", rating, text, date
         FROM reviews
        ORDER BY position`,
    ),
  ]);

  const byService = (rows) => {
    const groups = new Map();
    for (const { serviceId, ...rest } of rows) {
      if (!groups.has(serviceId)) groups.set(serviceId, []);
      groups.get(serviceId).push(rest);
    }
    return groups;
  };
  const packagesOf = byService(packages.rows);
  const samplesOf = byService(samples.rows);

  return {
    services: services.rows.map(({ imageSrc, imageAlt, ...service }) => ({
      id: service.id,
      name: service.name,
      shootTypes: service.shootTypes,
      fromPrice: service.fromPrice,
      priceUnit: service.priceUnit,
      description: service.description,
      image: { src: imageSrc, alt: imageAlt },
      packages: packagesOf.get(service.id) ?? [],
      samples: samplesOf.get(service.id) ?? [],
    })),
    // Không có giá (PO #6).
    extras: extras.rows,
    reviews: reviews.rows,
  };
}
