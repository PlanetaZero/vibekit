import { db } from '../db';
import { products } from '@shared/schema';

// Datos de templates desde client/src/lib/data.ts
const productsData = [
  {
    title: "SaaS Starter Kit",
    description: "Complete SaaS boilerplate with Auth, Stripe, and Dashboard.",
    price: 4900, // $49.00 en centavos
    category: "template",
    tags: ["Next.js", "Stripe", "Tailwind"],
    imageUrl: null,
    downloadUrl: null, // En producción, esto sería una URL de S3/CDN
    fileSize: null,
    requiredPlan: "free",
    isActive: true,
  },
  {
    title: "Portfolio Pro",
    description: "Minimalist portfolio template for developers and designers.",
    price: 2900, // $29.00 en centavos
    category: "template",
    tags: ["React", "Framer Motion"],
    imageUrl: null,
    downloadUrl: null,
    fileSize: null,
    requiredPlan: "free",
    isActive: true,
  },
  {
    title: "E-commerce v2",
    description: "Modern e-commerce storefront with cart and checkout.",
    price: 7900, // $79.00 en centavos
    category: "template",
    tags: ["Next.js", "Shopify", "Zustand"],
    imageUrl: null,
    downloadUrl: null,
    fileSize: null,
    requiredPlan: "free",
    isActive: true,
  },
];

async function seedProducts() {
  console.log('🌱 Seeding marketplace products...');

  try {
    // Verificar si ya existen datos
    const existing = await db.select().from(products).limit(1);
    if (existing.length > 0) {
      console.log('⚠️  Products already exist. Skipping seed.');
      return;
    }

    // Insertar datos
    for (const product of productsData) {
      await db.insert(products).values({
        title: product.title,
        description: product.description,
        price: product.price,
        category: product.category,
        tags: product.tags,
        imageUrl: product.imageUrl,
        downloadUrl: product.downloadUrl,
        fileSize: product.fileSize,
        requiredPlan: product.requiredPlan,
        isActive: product.isActive,
      });
    }

    console.log(`✅ Successfully seeded ${productsData.length} products`);
  } catch (error) {
    console.error('❌ Error seeding products:', error);
    throw error;
  }
}

// Ejecutar si se llama directamente
seedProducts()
  .then(() => {
    console.log('✅ Seed completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  });

