
import { db } from "./db.js";
import productData from "./productData.js";

async function insertProducts() {
  try {
    console.log("Start insert the our prodect");
    for (const product of productData) {
      await db.execute(
        `INSERT INTO products 
        (id, title, description, category, price, discount_percentage, rating, stock, brand, sku, weight, 
          warranty_information, shipping_information, availability_status, return_policy, minimum_order_quantity, 
          thumbnail, barcode, qr_code)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          product.id,
          product.title,
          product.description,
          product.category,
          product.price,
          product.discountPercentage,
          product.rating,
          product.stock,
          product.brand || null,
          product.sku,
          product.weight,
          product.warrantyInformation,
          product.shippingInformation,
          product.availabilityStatus,
          product.returnPolicy,
          product.minimumOrderQuantity,
          product.thumbnail,
          product.meta.barcode,
          product.meta.qrCode
        ]
      );

      // Insert dimensions
      if (product.dimensions) {
        await db.execute(
          `INSERT INTO product_dimensions (product_id, width, height, depth) VALUES (?, ?, ?, ?)`,
          [product.id, product.dimensions.width, product.dimensions.height, product.dimensions.depth]
        );
      }

      // Insert tags one prodect can has a multi tag
      if (product.tags && product.tags.length > 0) {
        for (const tag of product.tags) {
          await db.execute(
            `INSERT INTO product_tags (product_id, tag) VALUES (?, ?)`,
            [product.id, tag]
          );
        }
      }

      // Insert images one prodect can has a multi imeges
      if (product.images && product.images.length > 0) {
        for (let i = 0; i < product.images.length; i++) {
          await db.execute(
            `INSERT INTO product_images (product_id, image_url, display_order) VALUES (?, ?, ?)`,
            [product.id, product.images[i], i + 1]
          );
        }
      }

      // Insert reviews
      if (product.reviews && product.reviews.length > 0) {
        for (const review of product.reviews) {
          await db.execute(
            `INSERT INTO product_reviews (product_id, rating, comment, reviewer_name, reviewer_email, review_date)
              VALUES (?, ?, ?, ?, ?, ?)`,
            [product.id, review.rating, review.comment, review.reviewerName, review.reviewerEmail, review.date]
          );
        }
      }

      console.log(`donee  ${product.title} (ID: ${product.id})`);
    }

    console.log(`Totaly ${productData.length}`);

  }
  catch (error) {
    console.error("cant insert", error.message);
    console.error(error);
  }
  finally {
    await db.end();
    console.log("Database connection closed.");
  }
}

insertProducts();