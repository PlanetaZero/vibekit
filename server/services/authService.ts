import bcrypt from "bcryptjs";
import { storage } from "../storage";
import { registerSchema, loginSchema, type RegisterInput, type LoginInput } from "@shared/schema";
import type { User } from "@shared/schema";

export interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
}

export class AuthService {
  /**
   * Register a new user with email/password
   */
  async register(data: RegisterInput): Promise<AuthResult> {
    try {
      // Validate input
      const validation = registerSchema.safeParse(data);
      if (!validation.success) {
        return {
          success: false,
          error: validation.error.errors[0]?.message || "Invalid input",
        };
      }

      const { email, password, firstName, lastName } = validation.data;

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return {
          success: false,
          error: "User with this email already exists",
        };
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, 10);

      // Create user
      const user = await storage.createUser({
        email,
        passwordHash,
        firstName,
        lastName,
        authProvider: "email",
        emailVerified: false,
      });

      // Remove password hash from response
      const { passwordHash: _, ...userWithoutPassword } = user;

      return {
        success: true,
        user: userWithoutPassword as User,
      };
    } catch (error: any) {
      console.error("Registration error:", error);
      return {
        success: false,
        error: error.message || "Registration failed",
      };
    }
  }

  /**
   * Login with email/password
   */
  async login(data: LoginInput): Promise<AuthResult> {
    try {
      // Validate input
      const validation = loginSchema.safeParse(data);
      if (!validation.success) {
        return {
          success: false,
          error: validation.error.errors[0]?.message || "Invalid input",
        };
      }

      const { email, password } = validation.data;

      // Find user by email
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return {
          success: false,
          error: "Invalid email or password",
        };
      }

      // Check if user has password (not OAuth-only user)
      if (!user.passwordHash) {
        return {
          success: false,
          error: "This account uses OAuth. Please sign in with your provider.",
        };
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      if (!isValidPassword) {
        return {
          success: false,
          error: "Invalid email or password",
        };
      }

      // Remove password hash from response
      const { passwordHash: _, ...userWithoutPassword } = user;

      return {
        success: true,
        user: userWithoutPassword as User,
      };
    } catch (error: any) {
      console.error("Login error:", error);
      return {
        success: false,
        error: error.message || "Login failed",
      };
    }
  }

  /**
   * Find or create user from OAuth provider (Google/GitHub)
   * This method is prepared for future OAuth implementation
   */
  async findOrCreateOAuthUser(data: {
    email: string;
    provider: "google" | "github";
    providerId: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  }): Promise<User> {
    // Check if user exists with this email
    let user = await storage.getUserByEmail(data.email);

    if (user) {
      // Update provider info if needed
      if (user.authProvider !== data.provider || user.providerId !== data.providerId) {
        user = await storage.updateUser(user.id, {
          authProvider: data.provider,
          providerId: data.providerId,
          profileImageUrl: data.profileImageUrl || user.profileImageUrl,
          emailVerified: true,
        });
      }
      return user;
    }

    // Create new user
    user = await storage.createUser({
      email: data.email,
      authProvider: data.provider,
      providerId: data.providerId,
      firstName: data.firstName,
      lastName: data.lastName,
      profileImageUrl: data.profileImageUrl,
      emailVerified: true, // OAuth providers verify emails
      passwordHash: null, // No password for OAuth users
    });

    return user;
  }

  /**
   * Verify user password (useful for sensitive operations)
   */
  async verifyPassword(userId: string, password: string): Promise<boolean> {
    const user = await storage.getUser(userId);
    if (!user || !user.passwordHash) {
      return false;
    }
    return bcrypt.compare(password, user.passwordHash);
  }

  /**
   * Change user password
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<AuthResult> {
    try {
      const isValid = await this.verifyPassword(userId, currentPassword);
      if (!isValid) {
        return {
          success: false,
          error: "Current password is incorrect",
        };
      }

      if (newPassword.length < 8) {
        return {
          success: false,
          error: "New password must be at least 8 characters",
        };
      }

      const passwordHash = await bcrypt.hash(newPassword, 10);
      await storage.updateUser(userId, { passwordHash });

      return {
        success: true,
      };
    } catch (error: any) {
      console.error("Change password error:", error);
      return {
        success: false,
        error: error.message || "Failed to change password",
      };
    }
  }

  /**
   * Get user by ID (for session management)
   */
  async getUser(userId: string): Promise<User | null> {
    const user = await storage.getUser(userId);
    return user || null;
  }
}

export const authService = new AuthService();
