import {
  users,
  favorites,
  affiliateLinks,
  affiliateClicks,
  affiliateConversions,
  products,
  purchases,
  type User,
  type UpsertUser,
  type Favorite,
  type InsertFavorite,
  type AffiliateLink,
  type InsertAffiliateLink,
  type AffiliateClick,
  type AffiliateConversion,
  type InsertAffiliateConversion,
  type Product,
  type InsertProduct,
  type Purchase,
  type ProductQuery,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, sql, desc, count, or, ilike } from "drizzle-orm";
import type { SQL } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: {
    email: string;
    passwordHash?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    profileImageUrl?: string | null;
    authProvider?: string;
    providerId?: string | null;
    emailVerified?: boolean;
  }): Promise<User>;
  updateUser(id: string, data: Partial<{
    email?: string;
    passwordHash?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    profileImageUrl?: string | null;
    authProvider?: string;
    providerId?: string | null;
    emailVerified?: boolean;
    role?: string;
  }>): Promise<User>;
  
  // Favorites operations
  getFavorites(userId: string): Promise<Favorite[]>;
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(userId: string, itemId: string): Promise<void>;
  isFavorite(userId: string, itemId: string): Promise<boolean>;
  
  // Affiliate operations
  getAffiliateLinks(category?: string): Promise<AffiliateLink[]>;
  getAffiliateLink(id: string): Promise<AffiliateLink | undefined>;
  trackAffiliateClick(data: {
    linkId: string;
    userId?: string;
    ipAddress?: string;
    userAgent?: string;
    referer?: string;
    fingerprint?: string;
  }): Promise<AffiliateClick>;
  getAffiliateStats(options: {
    linkId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<{
    totalClicks: number;
    uniqueClicks: number;
    clicksByLink: Array<{ linkId: string; name: string; count: number; uniqueClicks: number }>;
    clicksByDate: Array<{ date: string; count: number }>;
    conversions: {
      total: number;
      totalAmount: number;
      totalCommission: number;
      conversionRate: number;
    };
  }>;
  createAffiliateConversion(data: InsertAffiliateConversion): Promise<AffiliateConversion>;
  getUserConversions(userId: string): Promise<AffiliateConversion[]>;
  
  // Marketplace operations
  getProducts(query: ProductQuery): Promise<{ products: Product[]; total: number }>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  
  // Purchase operations
  getPurchases(userId: string, status?: string): Promise<Purchase[]>;
  getPurchase(id: string): Promise<Purchase | undefined>;
  createPurchase(data: {
    userId: string;
    productId: string;
    amount: number;
    stripePaymentIntentId?: string;
    stripeSessionId?: string;
  }): Promise<Purchase>;
  updatePurchaseStatus(id: string, status: string, stripePaymentIntentId?: string): Promise<Purchase>;
  hasUserPurchasedProduct(userId: string, productId: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createUser(userData: {
    email: string;
    passwordHash?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    profileImageUrl?: string | null;
    authProvider?: string;
    providerId?: string | null;
    emailVerified?: boolean;
  }): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        email: userData.email,
        passwordHash: userData.passwordHash || null,
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
        profileImageUrl: userData.profileImageUrl || null,
        authProvider: userData.authProvider || "email",
        providerId: userData.providerId || null,
        emailVerified: userData.emailVerified || false,
      })
      .returning();
    return user;
  }

  async updateUser(id: string, data: Partial<{
    email?: string;
    passwordHash?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    profileImageUrl?: string | null;
    authProvider?: string;
    providerId?: string | null;
    emailVerified?: boolean;
    role?: string;
  }>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Favorites operations
  async getFavorites(userId: string): Promise<Favorite[]> {
    return await db
      .select()
      .from(favorites)
      .where(eq(favorites.userId, userId));
  }

  async addFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const [newFavorite] = await db
      .insert(favorites)
      .values(favorite)
      .returning();
    return newFavorite;
  }

  async removeFavorite(userId: string, itemId: string): Promise<void> {
    await db
      .delete(favorites)
      .where(
        and(
          eq(favorites.userId, userId),
          eq(favorites.itemId, itemId)
        )
      );
  }

  async isFavorite(userId: string, itemId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(favorites)
      .where(
        and(
          eq(favorites.userId, userId),
          eq(favorites.itemId, itemId)
        )
      )
      .limit(1);
    return !!result;
  }

  // Affiliate operations
  async getAffiliateLinks(category?: string): Promise<AffiliateLink[]> {
    const conditions = [eq(affiliateLinks.isActive, true)];
    
    if (category) {
      conditions.push(eq(affiliateLinks.category, category));
    }
    
    return await db
      .select()
      .from(affiliateLinks)
      .where(and(...conditions))
      .orderBy(affiliateLinks.name);
  }

  async getAffiliateLink(id: string): Promise<AffiliateLink | undefined> {
    const [link] = await db
      .select()
      .from(affiliateLinks)
      .where(
        and(
          eq(affiliateLinks.id, id),
          eq(affiliateLinks.isActive, true)
        )
      )
      .limit(1);
    return link;
  }

  async trackAffiliateClick(data: {
    linkId: string;
    userId?: string;
    ipAddress?: string;
    userAgent?: string;
    referer?: string;
    fingerprint?: string;
  }): Promise<AffiliateClick> {
    const [click] = await db
      .insert(affiliateClicks)
      .values({
        linkId: data.linkId,
        userId: data.userId,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        referer: data.referer,
        fingerprint: data.fingerprint,
      })
      .returning();
    return click;
  }

  async getAffiliateStats(options: {
    linkId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<{
    totalClicks: number;
    uniqueClicks: number;
    clicksByLink: Array<{ linkId: string; name: string; count: number; uniqueClicks: number }>;
    clicksByDate: Array<{ date: string; count: number }>;
    conversions: {
      total: number;
      totalAmount: number;
      totalCommission: number;
      conversionRate: number;
    };
  }> {
    // Construir condiciones de filtro para clicks
    const clickConditions: SQL[] = [];
    if (options.linkId) {
      clickConditions.push(eq(affiliateClicks.linkId, options.linkId));
    }
    if (options.startDate) {
      clickConditions.push(gte(affiliateClicks.clickedAt, options.startDate));
    }
    if (options.endDate) {
      clickConditions.push(lte(affiliateClicks.clickedAt, options.endDate));
    }
    const clickWhereClause = clickConditions.length > 0 ? and(...clickConditions) : undefined;

    // Construir condiciones de filtro para conversiones
    const conversionConditions = [];
    if (options.linkId) {
      conversionConditions.push(eq(affiliateConversions.linkId, options.linkId));
    }
    if (options.startDate) {
      conversionConditions.push(gte(affiliateConversions.convertedAt, options.startDate));
    }
    if (options.endDate) {
      conversionConditions.push(lte(affiliateConversions.convertedAt, options.endDate));
    }
    const conversionWhereClause = conversionConditions.length > 0 ? and(...conversionConditions) : undefined;

    // Total de clicks
    const totalResult = await db
      .select({ count: count() })
      .from(affiliateClicks)
      .where(clickWhereClause);
    const totalClicks = Number(totalResult[0]?.count || 0);

    // Clicks únicos (por fingerprint o userId)
    const uniqueClicksResult = await db
      .select({ 
        count: sql<number>`COUNT(DISTINCT COALESCE(${affiliateClicks.fingerprint}, ${affiliateClicks.userId}, ${affiliateClicks.ipAddress}))`
      })
      .from(affiliateClicks)
      .where(clickWhereClause);
    const uniqueClicks = Number(uniqueClicksResult[0]?.count || 0);

    // Clicks por link con unique clicks
    const clicksByLinkResult = await db
      .select({
        linkId: affiliateClicks.linkId,
        name: affiliateLinks.name,
        count: count(),
      })
      .from(affiliateClicks)
      .innerJoin(affiliateLinks, eq(affiliateClicks.linkId, affiliateLinks.id))
      .where(clickWhereClause)
      .groupBy(affiliateClicks.linkId, affiliateLinks.name)
      .orderBy(desc(count()));

    // Clicks únicos por link (subquery separada)
    const uniqueClicksByLink = await Promise.all(
      clicksByLinkResult.map(async (link) => {
        const uniqueResult = await db
          .select({
            count: sql<number>`COUNT(DISTINCT COALESCE(${affiliateClicks.fingerprint}, ${affiliateClicks.userId}, ${affiliateClicks.ipAddress}))`
          })
          .from(affiliateClicks)
          .where(
            and(
              eq(affiliateClicks.linkId, link.linkId),
              ...clickConditions
            )
          );
        return {
          linkId: link.linkId,
          uniqueClicks: Number(uniqueResult[0]?.count || 0),
        };
      })
    );

    // Clicks por fecha
    const clicksByDateResult = await db
      .select({
        date: sql<string>`DATE(${affiliateClicks.clickedAt})`,
        count: count(),
      })
      .from(affiliateClicks)
      .where(clickWhereClause)
      .groupBy(sql`DATE(${affiliateClicks.clickedAt})`)
      .orderBy(desc(sql`DATE(${affiliateClicks.clickedAt})`))
      .limit(30); // Últimos 30 días

    // Estadísticas de conversiones
    const conversionsResult = await db
      .select({
        total: count(),
        totalAmount: sql<number>`COALESCE(SUM(${affiliateConversions.amount}), 0)`,
        totalCommission: sql<number>`COALESCE(SUM(${affiliateConversions.commission}), 0)`,
      })
      .from(affiliateConversions)
      .where(
        and(
          conversionWhereClause,
          eq(affiliateConversions.status, "approved")
        )
      );
    
    const conversionsData = conversionsResult[0];
    const conversionsTotal = Number(conversionsData?.total || 0);
    const totalAmount = Number(conversionsData?.totalAmount || 0);
    const totalCommission = Number(conversionsData?.totalCommission || 0);
    const conversionRate = totalClicks > 0 ? (conversionsTotal / totalClicks) * 100 : 0;

    return {
      totalClicks,
      uniqueClicks,
      clicksByLink: clicksByLinkResult.map((r) => {
        const unique = uniqueClicksByLink.find((u) => u.linkId === r.linkId);
        return {
          linkId: r.linkId,
          name: r.name,
          count: Number(r.count),
          uniqueClicks: unique?.uniqueClicks || 0,
        };
      }),
      clicksByDate: clicksByDateResult.map((r) => ({
        date: r.date,
        count: Number(r.count),
      })),
      conversions: {
        total: conversionsTotal,
        totalAmount,
        totalCommission,
        conversionRate: Math.round(conversionRate * 100) / 100, // Redondear a 2 decimales
      },
    };
  }

  async createAffiliateConversion(data: InsertAffiliateConversion): Promise<AffiliateConversion> {
    const [conversion] = await db
      .insert(affiliateConversions)
      .values({
        clickId: data.clickId,
        linkId: data.linkId,
        userId: data.userId,
        amount: data.amount.toString(),
        commission: data.commission.toString(),
        commissionRate: data.commissionRate?.toString() || "0.00",
        orderId: data.orderId,
        metadata: data.metadata,
        status: "pending",
      })
      .returning();
    return conversion;
  }

  async getUserConversions(userId: string): Promise<AffiliateConversion[]> {
    return await db
      .select()
      .from(affiliateConversions)
      .where(eq(affiliateConversions.userId, userId))
      .orderBy(desc(affiliateConversions.convertedAt));
  }

  // Marketplace operations
  async getProducts(query: ProductQuery): Promise<{ products: Product[]; total: number }> {
    const conditions: SQL[] = [eq(products.isActive, true)];
    
    if (query.category) {
      conditions.push(eq(products.category, query.category));
    }
    
    if (query.plan) {
      conditions.push(eq(products.requiredPlan, query.plan));
    }
    
    if (query.search) {
      conditions.push(
        or(
          ilike(products.title, `%${query.search}%`),
          ilike(products.description, `%${query.search}%`)
        )!
      );
    }
    
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    // Contar total
    const totalResult = await db
      .select({ count: count() })
      .from(products)
      .where(whereClause);
    const total = Number(totalResult[0]?.count || 0);
    
    // Obtener productos
    const productsList = await db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(desc(products.createdAt))
      .limit(query.limit)
      .offset(query.offset);
    
    return { products: productsList, total };
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.id, id),
          eq(products.isActive, true)
        )
      )
      .limit(1);
    return product;
  }

  async createProduct(productData: InsertProduct): Promise<Product> {
    const [product] = await db
      .insert(products)
      .values({
        ...productData,
        tags: productData.tags as any,
        price: productData.price,
      })
      .returning();
    return product;
  }

  async updateProduct(id: string, productData: Partial<InsertProduct>): Promise<Product> {
    const [product] = await db
      .update(products)
      .set({
        ...productData,
        updatedAt: new Date(),
        ...(productData.tags && { tags: productData.tags as any }),
      })
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  // Purchase operations
  async getPurchases(userId: string, status?: string): Promise<Purchase[]> {
    const conditions: SQL[] = [eq(purchases.userId, userId)];
    
    if (status) {
      conditions.push(eq(purchases.status, status));
    }
    
    return await db
      .select()
      .from(purchases)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(purchases.purchasedAt));
  }

  async getPurchase(id: string): Promise<Purchase | undefined> {
    const [purchase] = await db
      .select()
      .from(purchases)
      .where(eq(purchases.id, id))
      .limit(1);
    return purchase;
  }

  async createPurchase(data: {
    userId: string;
    productId: string;
    amount: number;
    stripePaymentIntentId?: string;
    stripeSessionId?: string;
  }): Promise<Purchase> {
    const [purchase] = await db
      .insert(purchases)
      .values({
        userId: data.userId,
        productId: data.productId,
        amount: data.amount,
        stripePaymentIntentId: data.stripePaymentIntentId,
        stripeSessionId: data.stripeSessionId,
        status: "pending",
      })
      .returning();
    return purchase;
  }

  async updatePurchaseStatus(id: string, status: string, stripePaymentIntentId?: string): Promise<Purchase> {
    const updateData: any = {
      status,
      ...(status === "completed" && { completedAt: new Date() }),
      ...(stripePaymentIntentId && { stripePaymentIntentId }),
    };
    
    const [purchase] = await db
      .update(purchases)
      .set(updateData)
      .where(eq(purchases.id, id))
      .returning();
    return purchase;
  }

  async hasUserPurchasedProduct(userId: string, productId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(purchases)
      .where(
        and(
          eq(purchases.userId, userId),
          eq(purchases.productId, productId),
          eq(purchases.status, "completed")
        )
      )
      .limit(1);
    return !!result;
  }
}

export const storage = new DatabaseStorage();
