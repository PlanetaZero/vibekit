import { db } from '../db';
import { affiliateLinks } from '@shared/schema';

// Datos de affiliateLinks desde client/src/lib/data.ts
const affiliateLinksData = [
  {
    name: "Vercel",
    url: "https://vercel.com",
    category: "Hosting",
    description: "Develop. Preview. Ship. The best platform for Next.js.",
    emoji: "▲"
  },
  {
    name: "Supabase",
    url: "https://supabase.com",
    category: "Database",
    description: "The Open Source Firebase alternative.",
    emoji: "⚡"
  },
  {
    name: "Hostinger",
    url: "https://hostinger.com",
    category: "Hosting",
    description: "Web hosting made easy and affordable.",
    emoji: "🌐"
  },
  {
    name: "DigitalOcean",
    url: "https://digitalocean.com",
    category: "Cloud",
    description: "The simple cloud for developers.",
    emoji: "🌊"
  },
  {
    name: "OpenAI",
    url: "https://openai.com",
    category: "AI",
    description: "Creating safe AGI that benefits all of humanity.",
    emoji: "🧠"
  },
  {
    name: "Cursor",
    url: "https://cursor.sh",
    category: "Tooling",
    description: "The AI-first Code Editor.",
    emoji: "🖱️"
  },
  {
    name: "Figma",
    url: "https://figma.com",
    category: "Design",
    description: "The collaborative interface design tool.",
    emoji: "🎨"
  },
  {
    name: "Icons8",
    url: "https://icons8.com",
    category: "Assets",
    description: "Icons, illustrations, photos, music, and design tools.",
    emoji: "🎱"
  },
  {
    name: "Firebase",
    url: "https://firebase.google.com",
    category: "Backend",
    description: "App development platform by Google.",
    emoji: "🔥"
  },
  {
    name: "GitHub Copilot",
    url: "https://github.com/features/copilot",
    category: "AI",
    description: "Your AI pair programmer.",
    emoji: "🤖"
  }
];

async function seedAffiliates() {
  console.log('🌱 Seeding affiliate links...');

  try {
    // Verificar si ya existen datos
    const existing = await db.select().from(affiliateLinks).limit(1);
    if (existing.length > 0) {
      console.log('⚠️  Affiliate links already exist. Skipping seed.');
      return;
    }

    // Insertar datos
    for (const link of affiliateLinksData) {
      // Crear URL de afiliado con parámetros de tracking
      const urlObj = new URL(link.url);
      urlObj.searchParams.set('ref', 'vibekit');
      urlObj.searchParams.set('utm_source', 'vibekit');
      urlObj.searchParams.set('utm_medium', 'affiliate');
      
      await db.insert(affiliateLinks).values({
        name: link.name,
        url: link.url,
        affiliateUrl: urlObj.toString(),
        category: link.category,
        description: link.description,
        emoji: link.emoji,
        isActive: true,
      });
    }

    console.log(`✅ Successfully seeded ${affiliateLinksData.length} affiliate links`);
  } catch (error) {
    console.error('❌ Error seeding affiliate links:', error);
    throw error;
  }
}

// Ejecutar si se llama directamente
seedAffiliates()
  .then(() => {
    console.log('✅ Seed completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  });

