import type { Express, Request, Response } from "express";
import { authService } from "../services/authService";
import { getSession } from "../auth";

export function registerAuthRoutes(app: Express) {
  // POST /api/auth/register - Register new user
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const result = await authService.register(req.body);

      if (!result.success) {
        return res.status(400).json({
          message: result.error || "Registration failed",
        });
      }

      // Create session
      const session = getSession();
      req.session.userId = result.user!.id;
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "Failed to create session" });
        }

        res.status(201).json({
          message: "User registered successfully",
          user: {
            id: result.user!.id,
            email: result.user!.email,
            firstName: result.user!.firstName,
            lastName: result.user!.lastName,
            profileImageUrl: result.user!.profileImageUrl,
            authProvider: result.user!.authProvider,
          },
        });
      });
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  // POST /api/auth/login - Login user
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const result = await authService.login(req.body);

      if (!result.success) {
        return res.status(401).json({
          message: result.error || "Login failed",
        });
      }

      // Create session
      req.session.userId = result.user!.id;
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "Failed to create session" });
        }

        res.json({
          message: "Login successful",
          user: {
            id: result.user!.id,
            email: result.user!.email,
            firstName: result.user!.firstName,
            lastName: result.user!.lastName,
            profileImageUrl: result.user!.profileImageUrl,
            authProvider: result.user!.authProvider,
          },
        });
      });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // POST /api/auth/logout - Logout user
  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ message: "Logout failed" });
      }
      res.clearCookie("connect.sid");
      res.json({ message: "Logged out successfully" });
    });
  });

  // GET /api/auth/user - Get current user
  app.get("/api/auth/user", async (req: Request, res: Response) => {
    try {
      const userId = (req.session as any).userId;
      
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const user = await authService.getUser(userId);
      if (!user) {
        // Session has invalid user ID
        req.session.destroy(() => {});
        return res.status(401).json({ message: "User not found" });
      }

      // Remove sensitive data
      const { passwordHash, ...userWithoutPassword } = user;

      res.json(userWithoutPassword);
    } catch (error: any) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Failed to get user" });
    }
  });
}
