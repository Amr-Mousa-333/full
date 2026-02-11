import express from "express";
import { db } from "./db.js";

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// CORS middleware - IMPORTANT for frontend access
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

// Test endpoint
app.get("/", (req, res) => {
  res.json({ message: "Server is running!", status: "OK" });
});

app.get("/api/test", (req, res) => {
  res.json({ message: "API is working!", timestamp: new Date() });
});

// Get all products with their related data
app.get("/api/products", async (req, res) => {
  try {
    const [products] = await db.execute("SELECT * FROM products");

    // Fetch related data for each product
    const productsWithDetails = await Promise.all(
      products.map(async (product) => {
        // Get dimensions
        const [dimensions] = await db.execute(
          "SELECT width, height, depth FROM product_dimensions WHERE product_id = ?",
          [product.id]
        );

        // Get tags
        const [tags] = await db.execute(
          "SELECT tag FROM product_tags WHERE product_id = ?",
          [product.id]
        );

        // Get images
        const [images] = await db.execute(
          "SELECT image_url FROM product_images WHERE product_id = ? ORDER BY display_order",
          [product.id]
        );

        // Get reviews
        const [reviews] = await db.execute(
          "SELECT rating, comment, reviewer_name, reviewer_email, review_date FROM product_reviews WHERE product_id = ?",
          [product.id]
        );

        // Format the product data
        return {
          id: product.id,
          title: product.title,
          description: product.description,
          category: product.category,
          price: product.price,
          discountPercentage: product.discount_percentage,
          rating: product.rating,
          stock: product.stock,
          brand: product.brand,
          sku: product.sku,
          weight: product.weight,
          dimensions: dimensions[0] || null,
          warrantyInformation: product.warranty_information,
          shippingInformation: product.shipping_information,
          availabilityStatus: product.availability_status,
          returnPolicy: product.return_policy,
          minimumOrderQuantity: product.minimum_order_quantity,
          thumbnail: product.thumbnail,
          tags: tags.map((t) => t.tag),
          images: images.map((img) => img.image_url),
          reviews: reviews.map((r) => ({
            rating: r.rating,
            comment: r.comment,
            reviewerName: r.reviewer_name,
            reviewerEmail: r.reviewer_email,
            date: r.review_date,
          })),
          meta: {
            barcode: product.barcode,
            qrCode: product.qr_code,
          },
        };
      })
    );

    res.json({
      products: productsWithDetails,
      total: productsWithDetails.length,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});
// ==============================================لحد هنا كنا بنحيب الداتا اللي كانت فوق علشان دي ل برودكت الواحد


// ركز اللي جاي علشان نشتغل ب search زي مثلا http://localhost:5173/item/7
//  الرقم اللي فوق ركز فيه علشان دا رقم item form 1 to 30 until now
// Get single product by ID
app.get("/api/products/:id", async (req, res) => {
  try {
    const productId = req.params.id; //params is a num in  url link

    const [products] = await db.execute(
      "SELECT * FROM products WHERE id = ?",
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    const product = products[0];

    // Get dimensions
    const [dimensions] = await db.execute(
      "SELECT width, height, depth FROM product_dimensions WHERE product_id = ?",
      [productId]
    );

    // Get tags
    const [tags] = await db.execute(
      "SELECT tag FROM product_tags WHERE product_id = ?",
      [productId]
    );

    // Get images
    const [images] = await db.execute(
      "SELECT image_url FROM product_images WHERE product_id = ? ORDER BY display_order",
      [productId]
    );

    // Get reviews
    const [reviews] = await db.execute(
      "SELECT rating, comment, reviewer_name, reviewer_email, review_date FROM product_reviews WHERE product_id = ?",
      [productId]
    );

    const productWithDetails = {
      id: product.id,
      title: product.title,
      description: product.description,
      category: product.category,
      price: product.price,
      discountPercentage: product.discount_percentage,
      rating: product.rating,
      stock: product.stock,
      brand: product.brand,
      sku: product.sku,
      weight: product.weight,
      dimensions: dimensions[0] || null,
      warrantyInformation: product.warranty_information,
      shippingInformation: product.shipping_information,
      availabilityStatus: product.availability_status,
      returnPolicy: product.return_policy,
      minimumOrderQuantity: product.minimum_order_quantity,
      thumbnail: product.thumbnail,
      tags: tags.map((t) => t.tag),
      images: images.map((img) => img.image_url),
      reviews: reviews.map((r) => ({
        rating: r.rating,
        comment: r.comment,
        reviewerName: r.reviewer_name,
        reviewerEmail: r.reviewer_email,
        date: r.review_date,
      })),
      meta: {
        barcode: product.barcode,
        qrCode: product.qr_code,
      },
    };

    res.json(productWithDetails);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

// Get products by category
app.get("/api/products/category/:category", async (req, res) => {
  try {
    const category = req.params.category;

    const [products] = await db.execute(
      "SELECT * FROM products WHERE category = ?",
      [category]
    );

    const productsWithDetails = await Promise.all(
      products.map(async (product) => {
        const [dimensions] = await db.execute(
          "SELECT width, height, depth FROM product_dimensions WHERE product_id = ?",
          [product.id]
        );

        const [tags] = await db.execute(
          "SELECT tag FROM product_tags WHERE product_id = ?",
          [product.id]
        );

        const [images] = await db.execute(
          "SELECT image_url FROM product_images WHERE product_id = ? ORDER BY display_order",
          [product.id]
        );

        const [reviews] = await db.execute(
          "SELECT rating, comment, reviewer_name, reviewer_email, review_date FROM product_reviews WHERE product_id = ?",
          [product.id]
        );

        return {
          id: product.id,
          title: product.title,
          description: product.description,
          category: product.category,
          price: product.price,
          discountPercentage: product.discount_percentage,
          rating: product.rating,
          stock: product.stock,
          brand: product.brand,
          sku: product.sku,
          weight: product.weight,
          dimensions: dimensions[0] || null,
          warrantyInformation: product.warranty_information,
          shippingInformation: product.shipping_information,
          availabilityStatus: product.availability_status,
          returnPolicy: product.return_policy,
          minimumOrderQuantity: product.minimum_order_quantity,
          thumbnail: product.thumbnail,
          tags: tags.map((t) => t.tag),
          images: images.map((img) => img.image_url),
          reviews: reviews.map((r) => ({
            rating: r.rating,
            comment: r.comment,
            reviewerName: r.reviewer_name,
            reviewerEmail: r.reviewer_email,
            date: r.review_date,
          })),
          meta: {
            barcode: product.barcode,
            qrCode: product.qr_code,
          },
        };
      })
    );

    res.json({
      category: category,
      products: productsWithDetails,
      total: productsWithDetails.length,
    });
  } catch (error) {
    console.error("Error fetching products by category:", error);
    res.status(500).json({ error: "Failed to fetch products by category" });
  }
});

// Get all categories
app.get("/api/categories", async (req, res) => {
  try {
    const [categories] = await db.execute(
      "SELECT DISTINCT category FROM products ORDER BY category"
    );

    res.json({
      categories: categories.map((c) => c.category),
      total: categories.length,
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

// Search products
app.get("/api/products/search/:query", async (req, res) => {
  try {
    const query = `%${req.params.query}%`;

    const [products] = await db.execute(
      "SELECT * FROM products WHERE title LIKE ? OR description LIKE ? OR category LIKE ? OR brand LIKE ?",
      [query, query, query, query]
    );

    const productsWithDetails = await Promise.all(
      products.map(async (product) => {
        const [dimensions] = await db.execute(
          "SELECT width, height, depth FROM product_dimensions WHERE product_id = ?",
          [product.id]
        );

        const [tags] = await db.execute(
          "SELECT tag FROM product_tags WHERE product_id = ?",
          [product.id]
        );

        const [images] = await db.execute(
          "SELECT image_url FROM product_images WHERE product_id = ? ORDER BY display_order",
          [product.id]
        );

        const [reviews] = await db.execute(
          "SELECT rating, comment, reviewer_name, reviewer_email, review_date FROM product_reviews WHERE product_id = ?",
          [product.id]
        );

        return {
          id: product.id,
          title: product.title,
          description: product.description,
          category: product.category,
          price: product.price,
          discountPercentage: product.discount_percentage,
          rating: product.rating,
          stock: product.stock,
          brand: product.brand,
          sku: product.sku,
          weight: product.weight,
          dimensions: dimensions[0] || null,
          warrantyInformation: product.warranty_information,
          shippingInformation: product.shipping_information,
          availabilityStatus: product.availability_status,
          returnPolicy: product.return_policy,
          minimumOrderQuantity: product.minimum_order_quantity,
          thumbnail: product.thumbnail,
          tags: tags.map((t) => t.tag),
          images: images.map((img) => img.image_url),
          reviews: reviews.map((r) => ({
            rating: r.rating,
            comment: r.comment,
            reviewerName: r.reviewer_name,
            reviewerEmail: r.reviewer_email,
            date: r.review_date,
          })),
          meta: {
            barcode: product.barcode,
            qrCode: product.qr_code,
          },
        };
      })
    );

    res.json({
      query: req.params.query,
      products: productsWithDetails,
      total: productsWithDetails.length,
    });
  } catch (error) {
    console.error("Error searching products:", error);
    res.status(500).json({ error: "Failed to search products" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Available endpoints:`);
  console.log(`  GET /api/products - Get all products`);
  console.log(`  GET /api/products/:id - Get single product`);
  console.log(`  GET /api/products/category/:category - Get products by category`);
  console.log(`  GET /api/categories - Get all categories`);
  console.log(`  GET /api/products/search/:query - Search products`);
});