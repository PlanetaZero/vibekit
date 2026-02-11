import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import { authService } from "./services/authService";

/**
 * Get session middleware configuration
 */
export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: sessionTtl,
    },
  });
}

/**
 * Setup authentication middleware
 */
export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
}

/**
 * Middleware to check if user is authenticated
 */
export const isAuthenticated: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req.session as any).userId;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Verify user still exists
    const user = await authService.getUser(userId);
    if (!user) {
      // User was deleted, destroy session
      req.session.destroy(() => {});
      return res.status(401).json({ message: "User not found" });
    }

    // Attach user to request for use in routes
    (req as any).user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(500).json({ message: "Authentication error" });
  }
};

/**
 * Extend Express Session type to include userId
 */
declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}
