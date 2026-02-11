import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull().unique(),
  passwordHash: varchar("password_hash"), // null for OAuth users
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  authProvider: varchar("auth_provider").default("email"), // email, google, github, replit
  providerId: varchar("provider_id"), // OAuth provider user ID (for Google/GitHub)
  emailVerified: boolean("email_verified").default(false),
  role: varchar("role").default("user"), // user, admin
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("IDX_users_email").on(table.email),
  index("IDX_users_provider").on(table.authProvider, table.providerId),
]);

// Favorites table to sync user favorites across devices
export const favorites = pgTable("favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  itemId: varchar("item_id").notNull(),
  itemType: varchar("item_type").notNull(), // guide, tool, template, course, etc.
  itemData: jsonb("item_data").notNull(), // Store the complete item for quick access
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  favorites: many(favorites),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, {
    fields: [favorites.userId],
    references: [users.id],
  }),
}));

// Affiliate Links table
export const affiliateLinks = pgTable("affiliate_links", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  url: varchar("url").notNull(),
  affiliateUrl: varchar("affiliate_url").notNull(),
  category: varchar("category").notNull(),
  description: text("description"),
  emoji: varchar("emoji"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("IDX_affiliate_category").on(table.category),
]);

// Affiliate Clicks tracking table
export const affiliateClicks = pgTable("affiliate_clicks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  linkId: varchar("link_id").notNull().references(() => affiliateLinks.id, { onDelete: 'cascade' }),
  userId: varchar("user_id").references(() => users.id, { onDelete: 'set null' }),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  referer: text("referer"),
  fingerprint: varchar("fingerprint"), // Para tracking de usuarios únicos
  clickedAt: timestamp("clicked_at").defaultNow(),
}, (table) => [
  index("IDX_affiliate_clicks_link").on(table.linkId),
  index("IDX_affiliate_clicks_date").on(table.clickedAt),
  index("IDX_affiliate_clicks_user").on(table.userId),
  index("IDX_affiliate_clicks_fingerprint").on(table.fingerprint),
]);

// Relations
export const affiliateLinksRelations = relations(affiliateLinks, ({ many }) => ({
  clicks: many(affiliateClicks),
}));

export const affiliateClicksRelations = relations(affiliateClicks, ({ one }) => ({
  link: one(affiliateLinks, {
    fields: [affiliateClicks.linkId],
    references: [affiliateLinks.id],
  }),
  user: one(users, {
    fields: [affiliateClicks.userId],
    references: [users.id],
  }),
}));

// Affiliate Conversions table (ventas/comisiones)
export const affiliateConversions = pgTable("affiliate_conversions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clickId: varchar("click_id").references(() => affiliateClicks.id, { onDelete: 'set null' }),
  linkId: varchar("link_id").notNull().references(() => affiliateLinks.id, { onDelete: 'cascade' }),
  userId: varchar("user_id").references(() => users.id, { onDelete: 'set null' }),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(), // Monto de la venta
  commission: decimal("commission", { precision: 10, scale: 2 }).notNull(), // Comisión calculada
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).default("0.00"), // % de comisión
  status: varchar("status").notNull().default("pending"), // pending, approved, paid, rejected
  orderId: varchar("order_id"), // ID de orden externa (opcional)
  metadata: jsonb("metadata"), // Datos adicionales
  convertedAt: timestamp("converted_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
  paidAt: timestamp("paid_at"),
}, (table) => [
  index("IDX_affiliate_conversions_link").on(table.linkId),
  index("IDX_affiliate_conversions_user").on(table.userId),
  index("IDX_affiliate_conversions_status").on(table.status),
  index("IDX_affiliate_conversions_date").on(table.convertedAt),
]);

export const affiliateConversionsRelations = relations(affiliateConversions, ({ one }) => ({
  click: one(affiliateClicks, {
    fields: [affiliateConversions.clickId],
    references: [affiliateClicks.id],
  }),
  link: one(affiliateLinks, {
    fields: [affiliateConversions.linkId],
    references: [affiliateLinks.id],
  }),
  user: one(users, {
    fields: [affiliateConversions.userId],
    references: [users.id],
  }),
}));

// Schemas
export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
  authProvider: true,
  providerId: true,
});

// Auth schemas
export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export const insertFavoriteSchema = createInsertSchema(favorites).omit({
  id: true,
  createdAt: true,
});

export const insertAffiliateLinkSchema = createInsertSchema(affiliateLinks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAffiliateConversionSchema = createInsertSchema(affiliateConversions).omit({
  id: true,
  convertedAt: true,
  approvedAt: true,
  paidAt: true,
}).extend({
  amount: z.string().or(z.number()),
  commission: z.string().or(z.number()),
  commissionRate: z.string().or(z.number()).optional(),
});

// Query validation schemas
export const affiliateQuerySchema = z.object({
  category: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
  offset: z.coerce.number().int().nonnegative().default(0),
});

export const affiliateStatsQuerySchema = z.object({
  linkId: z.string().uuid().optional(),
  startDate: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  endDate: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
});

export const affiliateConversionSchema = z.object({
  clickId: z.string().uuid().optional(),
  linkId: z.string().uuid(),
  amount: z.number().positive(),
  commissionRate: z.number().min(0).max(100).default(10), // % de comisión
  orderId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

// Products table (Marketplace)
export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(), // centavos
  category: varchar("category").notNull(), // template, ui-kit, prompt-pack, mini-app
  tags: jsonb("tags").notNull(), // array de strings
  imageUrl: varchar("image_url"),
  downloadUrl: varchar("download_url"), // S3/CDN URL
  fileSize: integer("file_size"), // bytes
  requiredPlan: varchar("required_plan").default("free"), // free, pro, business
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("IDX_products_category").on(table.category),
  index("IDX_products_required_plan").on(table.requiredPlan),
  index("IDX_products_is_active").on(table.isActive),
]);

// Purchases table
export const purchases = pgTable("purchases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  productId: varchar("product_id").notNull().references(() => products.id, { onDelete: 'restrict' }),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  stripeSessionId: varchar("stripe_session_id"), // Para checkout sessions
  amount: integer("amount").notNull(), // centavos
  status: varchar("status").notNull().default("pending"), // pending, completed, failed, refunded
  purchasedAt: timestamp("purchased_at").defaultNow(),
  completedAt: timestamp("completed_at"),
}, (table) => [
  index("IDX_purchases_user").on(table.userId),
  index("IDX_purchases_product").on(table.productId),
  index("IDX_purchases_status").on(table.status),
  index("IDX_purchases_stripe_payment_intent").on(table.stripePaymentIntentId),
]);

// Relations
export const productsRelations = relations(products, ({ many }) => ({
  purchases: many(purchases),
}));

export const purchasesRelations = relations(purchases, ({ one }) => ({
  user: one(users, {
    fields: [purchases.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [purchases.productId],
    references: [products.id],
  }),
}));

// Marketplace schemas
export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  tags: z.array(z.string()),
  price: z.number().positive(),
});

export const productQuerySchema = z.object({
  category: z.string().optional(),
  plan: z.string().optional(),
  search: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
  offset: z.coerce.number().int().nonnegative().default(0),
});

export const purchaseQuerySchema = z.object({
  status: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).default(20),
  offset: z.coerce.number().int().nonnegative().default(0),
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertFavorite = z.infer<typeof insertFavoriteSchema>;
export type Favorite = typeof favorites.$inferSelect;
export type AffiliateLink = typeof affiliateLinks.$inferSelect;
export type InsertAffiliateLink = z.infer<typeof insertAffiliateLinkSchema>;
export type AffiliateClick = typeof affiliateClicks.$inferSelect;
export type AffiliateConversion = typeof affiliateConversions.$inferSelect;
export type InsertAffiliateConversion = z.infer<typeof insertAffiliateConversionSchema>;
export type AffiliateQuery = z.infer<typeof affiliateQuerySchema>;
export type AffiliateStatsQuery = z.infer<typeof affiliateStatsQuerySchema>;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Purchase = typeof purchases.$inferSelect;
export type ProductQuery = z.infer<typeof productQuerySchema>;
export type PurchaseQuery = z.infer<typeof purchaseQuerySchema>;
