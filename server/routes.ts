import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import multer from "multer";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  loginSchema,
  insertLicenseAgreementSchema,
  insertReviewSchema,
  type User,
  type InsertUser 
} from "@shared/schema";
import { z } from "zod";
import { sql } from "drizzle-orm";

// Extend session type to include user
declare module "express-session" {
  interface SessionData {
    userId?: string;
    user?: User;
  }
}

// Auth middleware
const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
};

// Admin middleware
const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.session.user || (req.session.user.role !== "admin" && req.session.user.role !== "moderator")) {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};


export async function registerRoutes(app: Express): Promise<Server> {
  // Automatic moderation system
  interface ModerationResult {
    status: "pending" | "approved" | "rejected";
    flags: string[];
    score: number;
  }

  async function applyAutoModeration(reviewData: any): Promise<ModerationResult> {
    const flags: string[] = [];
    let score = 0;
    
    const text = `${reviewData.title} ${reviewData.content}`.toLowerCase();
    
    // Spam detection patterns
    const spamPatterns = [
      /(.)\1{4,}/g, // Repeated characters (aaaaa)
      /\b(buy|sale|cheap|discount|promo|free|win|cash|money|urgent|act now|limited time)\b/g,
      /https?:\/\/[^\s]+/g, // URLs
      /\b\d{10,}\b/g, // Phone numbers
      /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g, // Email addresses
    ];
    
    // Profanity and inappropriate content
    const profanityPatterns = [
      /\b(damn|hell|crap|stupid|idiot|terrible|awful|worst|hate|sucks|scam|fraud|fake)\b/g,
    ];
    
    // Spam detection
    spamPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        flags.push(`spam_pattern: ${pattern.source}`);
        score += matches.length * 20;
      }
    });
    
    // Profanity detection
    profanityPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        flags.push(`profanity: ${pattern.source}`);
        score += matches.length * 15;
      }
    });
    
    // Length checks
    if (reviewData.title.length < 3) {
      flags.push("title_too_short");
      score += 10;
    }
    
    if (reviewData.content.length < 10) {
      flags.push("content_too_short");
      score += 15;
    }
    
    if (reviewData.content.length > 2000) {
      flags.push("content_too_long");
      score += 10;
    }
    
    // Rating validation
    if (reviewData.rating < 1 || reviewData.rating > 5) {
      flags.push("invalid_rating");
      score += 30;
    }
    
    // All caps detection (use original text before lowercasing)
    const originalText = `${reviewData.title} ${reviewData.content}`;
    const upperCaseRatio = (originalText.match(/[A-Z]/g) || []).length / originalText.length;
    if (upperCaseRatio > 0.7) {
      flags.push("excessive_caps");
      score += 20;
    }
    
    // Determine status based on score
    let status: "pending" | "approved" | "rejected";
    if (score >= 50) {
      status = "rejected";
    } else if (score >= 20) {
      status = "pending";
    } else {
      status = "approved";
    }
    
    return { status, flags, score };
  }

  // Require SESSION_SECRET in production
  if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET environment variable is required in production');
  }
  
  if (!process.env.SESSION_SECRET) {
    console.warn('⚠️  Warning: SESSION_SECRET not set. Using development secret. DO NOT use in production!');
  }

  // Trust proxy for secure cookies behind reverse proxy
  if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  // Session configuration
  app.use(session({
    secret: process.env.SESSION_SECRET || 'dev-secret-only-for-local-development',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production', // Secure cookies in production
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
    },
    name: 'sessionId' // Don't use default connect.sid
  }));

  // Auth Routes
  
  // Register endpoint
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingByEmail = await storage.getUserByEmail(validatedData.email);
      if (existingByEmail) {
        return res.status(400).json({ message: "User with this email already exists" });
      }
      
      const existingByPhone = await storage.getUserByPhone(validatedData.phone);
      if (existingByPhone) {
        return res.status(400).json({ message: "User with this phone number already exists" });
      }

      // Create user
      const user = await storage.createUser(validatedData);
      
      // If user accepted license, record the acceptance
      if (validatedData.licenseAccepted) {
        const activeLicense = await storage.getActiveLicenseAgreement();
        if (activeLicense) {
          const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
          const userAgent = req.get('User-Agent') || 'unknown';
          
          await storage.recordLicenseAcceptance({
            userId: user.id,
            licenseAgreementId: activeLicense.id,
            ipAddress,
            userAgent
          });
        }
      }
      
      // Regenerate session to prevent session fixation
      req.session.regenerate((err) => {
        if (err) {
          console.error('Session regeneration error:', err);
          return res.status(500).json({ message: "Session error" });
        }
        req.session.userId = user.id;
        req.session.user = user;
        
        // Save session to ensure it's persisted
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error('Session save error:', saveErr);
            return res.status(500).json({ message: "Session error" });
          }
          
          // Return user without password
          const { password, ...userWithoutPassword } = user;
          res.status(201).json({ 
            message: "Registration successful", 
            user: userWithoutPassword 
          });
        });
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      console.error("Registration error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Login endpoint
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { emailOrPhone, password } = loginSchema.parse(req.body);
      
      // Find user by email or phone
      const user = await storage.getUserByEmailOrPhone(emailOrPhone);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Check if user is active
      if (user.status === "suspended") {
        return res.status(403).json({ message: "Account suspended" });
      }

      // Validate password
      const isValidPassword = await storage.validatePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Regenerate session to prevent session fixation
      req.session.regenerate((err) => {
        if (err) {
          console.error('Session regeneration error:', err);
          return res.status(500).json({ message: "Session error" });
        }
        req.session.userId = user.id;
        req.session.user = user;
        
        // Save session to ensure it's persisted
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error('Session save error:', saveErr);
            return res.status(500).json({ message: "Session error" });
          }
          
          // Return user without password
          const { password: _, ...userWithoutPassword } = user;
          res.json({ 
            message: "Login successful", 
            user: userWithoutPassword 
          });
        });
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Logout endpoint
  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ message: "Could not log out" });
      }
      // Clear sessionId cookie with exact same attributes as when set
      res.clearCookie('sessionId', {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax'
      });
      res.json({ message: "Logout successful" });
    });
  });

  // Get current user
  app.get("/api/auth/me", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Update session with latest user data
      req.session.user = user;
      
      // Return user without password
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error) {
      console.error("Get current user error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update user profile
  app.put("/api/auth/profile", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      const { fullName, email, phone, currentPassword, password: newPassword } = req.body;
      
      // Get current user
      const currentUser = await storage.getUser(userId);
      if (!currentUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // If changing password, verify current password
      if (newPassword && currentPassword) {
        const isValidPassword = await storage.validatePassword(currentPassword, currentUser.password);
        if (!isValidPassword) {
          return res.status(400).json({ message: "Current password is incorrect" });
        }
      }

      // Check if email is taken by another user
      if (email && email !== currentUser.email) {
        const existingUser = await storage.getUserByEmail(email);
        if (existingUser && existingUser.id !== userId) {
          return res.status(400).json({ message: "Email is already taken" });
        }
      }

      // Check if phone is taken by another user
      if (phone && phone !== currentUser.phone) {
        const existingUser = await storage.getUserByPhone(phone);
        if (existingUser && existingUser.id !== userId) {
          return res.status(400).json({ message: "Phone number is already taken" });
        }
      }

      // Prepare update data
      const updateData: any = {};
      if (fullName) updateData.fullName = fullName;
      if (email) updateData.email = email;
      if (phone) updateData.phone = phone;
      if (newPassword) updateData.password = newPassword;

      // Update user
      const updatedUser = await storage.updateUser(userId, updateData);
      if (!updatedUser) {
        return res.status(500).json({ message: "Failed to update profile" });
      }

      // Update session
      req.session.user = updatedUser;

      // Return user without password
      const { password, ...userWithoutPassword } = updatedUser;
      res.json({ 
        message: "Profile updated successfully", 
        user: userWithoutPassword 
      });
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // License Agreement Routes
  
  // Get current active license agreement (public endpoint)
  app.get("/api/license/current", async (req: Request, res: Response) => {
    try {
      const licenseAgreement = await storage.getActiveLicenseAgreement();
      if (!licenseAgreement) {
        return res.status(404).json({ message: "No active license agreement found" });
      }
      res.json({ licenseAgreement });
    } catch (error) {
      console.error("Get license agreement error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get user's license acceptance history
  app.get("/api/license/history", requireAuth, async (req: Request, res: Response) => {
    try {
      const acceptances = await storage.getUserLicenseAcceptances(req.session.userId!);
      res.json({ acceptances });
    } catch (error) {
      console.error("Get license history error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Accept a license agreement
  app.post("/api/license/accept", requireAuth, async (req: Request, res: Response) => {
    try {
      const { licenseAgreementId } = req.body;
      
      if (!licenseAgreementId) {
        return res.status(400).json({ message: "License agreement ID is required" });
      }

      // Get client IP and user agent for tracking
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.get('User-Agent') || 'unknown';

      const acceptance = await storage.recordLicenseAcceptance({
        userId: req.session.userId!,
        licenseAgreementId,
        ipAddress,
        userAgent
      });

      res.json({ 
        message: "License agreement accepted successfully", 
        acceptance 
      });
    } catch (error) {
      console.error("License acceptance error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin License Agreement Routes
  
  // Create new license agreement (admin only)
  app.post("/api/admin/license", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const validatedData = insertLicenseAgreementSchema.parse(req.body);
      const licenseAgreement = await storage.createLicenseAgreementAtomic(validatedData);
      res.status(201).json({ 
        message: "License agreement created successfully", 
        licenseAgreement 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      console.error("Create license agreement error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get all license agreements (admin only)
  app.get("/api/admin/license", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const agreements = await storage.getAllLicenseAgreements();
      res.json({ agreements });
    } catch (error) {
      console.error("Get all license agreements error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update license agreement (admin only)
  app.put("/api/admin/license/:id", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const validatedData = insertLicenseAgreementSchema.partial().parse(req.body);
      const licenseAgreement = await storage.updateLicenseAgreementAtomic(id, validatedData);
      if (!licenseAgreement) {
        return res.status(404).json({ message: "License agreement not found" });
      }
      
      res.json({ 
        message: "License agreement updated successfully", 
        licenseAgreement 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      console.error("Update license agreement error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Review Routes
  
  // Create a new review (authenticated users)
  app.post("/api/reviews", requireAuth, async (req: Request, res: Response) => {
    try {
      const validatedData = insertReviewSchema.parse(req.body);
      
      // Apply automatic moderation
      const moderationResult = await applyAutoModeration(validatedData);
      
      // Create review with auto-moderation status and audit data
      const review = await storage.createReview({
        ...validatedData,
        userId: req.session.userId!,
        autoModerationScore: moderationResult.score,
        autoModerationFlags: JSON.stringify(moderationResult.flags),
        autoModeratedAt: new Date()
      } as any);
      
      res.status(201).json({ 
        message: "Review created successfully", 
        review,
        moderation: moderationResult
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      }
      console.error("Create review error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get approved reviews (public endpoint)
  app.get("/api/reviews/approved", async (req: Request, res: Response) => {
    try {
      const reviews = await storage.getApprovedReviews();
      res.json({ reviews });
    } catch (error) {
      console.error("Get approved reviews error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get user's own reviews
  app.get("/api/reviews/user", requireAuth, async (req: Request, res: Response) => {
    try {
      const reviews = await storage.getReviewsByUser(req.session.userId!);
      res.json({ reviews });
    } catch (error) {
      console.error("Get user reviews error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Get all reviews
  app.get("/api/admin/reviews", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const reviews = await storage.getAllReviews();
      res.json({ reviews });
    } catch (error) {
      console.error("Get all reviews error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Update review status
  app.put("/api/admin/reviews/:id/status", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status, note } = req.body;
      
      if (!["pending", "approved", "rejected", "hidden"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const review = await storage.updateReviewStatus(
        id, 
        status, 
        req.session.userId!, 
        note
      );
      
      if (!review) {
        return res.status(404).json({ message: "Review not found" });
      }
      
      res.json({ 
        message: "Review status updated successfully", 
        review 
      });
    } catch (error) {
      console.error("Update review status error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Transaction Routes (Balance top-up system)
  
  // Create transaction (user submits receipt)
  app.post("/api/transactions", requireAuth, async (req: Request, res: Response) => {
    try {
      const { amount, receiptUrl } = req.body;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Valid amount is required" });
      }
      
      const transaction = await storage.createTransaction({
        userId: req.session.userId!,
        amount: amount.toString(),
        receiptUrl: receiptUrl || null
      });
      
      res.status(201).json({ 
        message: "Transaction submitted successfully. It will be verified within 24 hours.",
        transaction 
      });
    } catch (error) {
      console.error("Create transaction error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get user transactions
  app.get("/api/transactions/user", requireAuth, async (req: Request, res: Response) => {
    try {
      const transactions = await storage.getTransactionsByUser(req.session.userId!);
      res.json({ transactions });
    } catch (error) {
      console.error("Get user transactions error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get user balance history
  app.get("/api/balance/history", requireAuth, async (req: Request, res: Response) => {
    try {
      const balanceHistory = await storage.getUserBalanceTransactions(req.session.userId!);
      res.json({ balanceHistory });
    } catch (error) {
      console.error("Get balance history error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Get all transactions
  app.get("/api/admin/transactions", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const transactions = await storage.getAllTransactions();
      res.json({ transactions });
    } catch (error) {
      console.error("Get all transactions error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Update transaction status (approve/reject)
  app.put("/api/admin/transactions/:id/status", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status, note } = req.body;
      
      if (!["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      if (status === "approved") {
        // Use atomic balance update
        await storage.processTransactionApproval(id, req.session.userId!);
        res.json({ message: "Transaction approved and balance updated successfully" });
      } else {
        const transaction = await storage.updateTransactionStatus(
          id, 
          status, 
          note, 
          req.session.userId!
        );
        
        if (!transaction) {
          return res.status(404).json({ message: "Transaction not found" });
        }
        
        res.json({ 
          message: "Transaction status updated successfully", 
          transaction 
        });
      }
    } catch (error) {
      console.error("Update transaction status error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Company Documents Routes
  
  // Get active company documents (public)
  app.get("/api/documents", async (req: Request, res: Response) => {
    try {
      const documents = await storage.getActiveDocuments();
      res.json({ documents });
    } catch (error) {
      console.error("Get documents error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Get all documents
  app.get("/api/admin/documents", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const documents = await storage.getAllDocuments();
      res.json({ documents });
    } catch (error) {
      console.error("Get all documents error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Create document
  app.post("/api/admin/documents", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { title, content, fileUrl, status, displayOrder } = req.body;
      
      const document = await storage.createDocument({
        title,
        content,
        fileUrl: fileUrl || null,
        status: status || "active",
        displayOrder: displayOrder || 0
      });
      
      res.status(201).json({ 
        message: "Document created successfully",
        document 
      });
    } catch (error) {
      console.error("Create document error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Update document
  app.put("/api/admin/documents/:id", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const document = await storage.updateDocument(id, updateData);
      
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      
      res.json({ 
        message: "Document updated successfully",
        document 
      });
    } catch (error) {
      console.error("Update document error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Product Management Routes (Admin)
  
  // Get all products
  app.get("/api/products", async (req: Request, res: Response) => {
    try {
      const products = await storage.getActiveProducts();
      res.json({ products });
    } catch (error) {
      console.error("Get products error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Get all products (including inactive)
  app.get("/api/admin/products", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const products = await storage.getProducts();
      res.json({ products });
    } catch (error) {
      console.error("Get all products error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Create product
  app.post("/api/admin/products", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { name, description, price, isActive } = req.body;
      
      if (!name || !price) {
        return res.status(400).json({ message: "Name and price are required" });
      }
      
      const product = await storage.createProduct({
        name,
        description: description || null,
        price: price.toString(),
        isActive: isActive !== undefined ? isActive : true
      });
      
      res.status(201).json({ 
        message: "Product created successfully",
        product 
      });
    } catch (error) {
      console.error("Create product error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Update product
  app.put("/api/admin/products/:id", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      if (updateData.price) {
        updateData.price = updateData.price.toString();
      }
      
      const product = await storage.updateProduct(id, updateData);
      
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      res.json({ 
        message: "Product updated successfully",
        product 
      });
    } catch (error) {
      console.error("Update product error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // User Profile Routes
  
  // Update user profile
  app.put("/api/profile", requireAuth, async (req: Request, res: Response) => {
    try {
      const { fullName, email, phone } = req.body;
      const updateData: any = {};
      
      if (fullName) updateData.fullName = fullName;
      if (email) updateData.email = email;
      if (phone) updateData.phone = phone;
      
      // Check if email/phone already exists (if being updated)
      if (email) {
        const existingByEmail = await storage.getUserByEmail(email);
        if (existingByEmail && existingByEmail.id !== req.session.userId) {
          return res.status(400).json({ message: "Email already in use by another account" });
        }
      }
      
      if (phone) {
        const existingByPhone = await storage.getUserByPhone(phone);
        if (existingByPhone && existingByPhone.id !== req.session.userId) {
          return res.status(400).json({ message: "Phone number already in use by another account" });
        }
      }
      
      const user = await storage.updateUser(req.session.userId!, updateData);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Update session
      req.session.user = user;
      
      // Return user without password
      const { password, ...userWithoutPassword } = user;
      res.json({ 
        message: "Profile updated successfully",
        user: userWithoutPassword 
      });
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Translation Routes (for multilingual support)
  
  // Get translations for an entity
  app.get("/api/translations/:entityType/:entityId", async (req: Request, res: Response) => {
    try {
      const { entityType, entityId } = req.params;
      const { language } = req.query;
      
      const translations = await storage.getTranslations(
        entityType, 
        entityId, 
        language as string
      );
      
      res.json({ translations });
    } catch (error) {
      console.error("Get translations error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Create/Update translation
  app.post("/api/admin/translations", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { entityType, entityId, fieldName, language, value } = req.body;
      
      if (!entityType || !entityId || !fieldName || !language || !value) {
        return res.status(400).json({ message: "All fields are required" });
      }
      
      const translation = await storage.createTranslation({
        entityType,
        entityId,
        fieldName,
        language,
        value
      });
      
      res.status(201).json({ 
        message: "Translation created successfully",
        translation 
      });
    } catch (error) {
      console.error("Create translation error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Get all users
  app.get("/api/admin/users", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const users = await storage.getAllUsers();
      // Remove passwords from response
      const safeUsers = users.map((user) => {
        const { password, ...safeUser } = user;
        return safeUser;
      });
      res.json({ users: safeUsers });
    } catch (error) {
      console.error("Get all users error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Reset user password
  app.post("/api/admin/users/:id/reset-password", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      // Check if user exists first
      const existingUser = await storage.getUser(id);
      if (!existingUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Reset password
      const result = await storage.resetUserPassword(id);
      
      if (!result.user) {
        return res.status(404).json({ message: "Failed to reset password" });
      }
      
      res.json({ 
        message: "Password reset successfully",
        tempPassword: result.tempPassword,
        userId: id
      });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // File upload for receipts
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
      // Allow images only
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Only image files are allowed!'));
      }
    },
  });

  app.post("/api/upload/receipt", requireAuth, upload.single('receipt'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      // In a real app, you'd save this to a cloud storage service
      // For now, we'll create a data URL that can be stored
      const base64 = req.file.buffer.toString('base64');
      const dataUrl = `data:${req.file.mimetype};base64,${base64}`;

      res.json({
        success: true,
        url: dataUrl,
        filename: req.file.originalname,
        size: req.file.size,
      });
    } catch (error) {
      console.error("File upload error:", error);
      res.status(500).json({ message: "File upload failed" });
    }
  });

  // Product Routes
  
  // Get all active products (public endpoint)
  app.get("/api/products", async (req: Request, res: Response) => {
    try {
      const products = await storage.getActiveProducts();
      res.json({ products });
    } catch (error) {
      console.error("Get products error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Get all products (including inactive)
  app.get("/api/admin/products", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const products = await storage.getProducts();
      res.json({ products });
    } catch (error) {
      console.error("Get all products error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Create product
  app.post("/api/admin/products", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { name, description, price, isActive = true } = req.body;
      
      if (!name || !price) {
        return res.status(400).json({ message: "Name and price are required" });
      }
      
      const product = await storage.createProduct({
        name,
        description: description || null,
        price: price.toString(),
        isActive
      });
      
      res.status(201).json({ 
        message: "Product created successfully", 
        product 
      });
    } catch (error) {
      console.error("Create product error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin: Update product
  app.put("/api/admin/products/:id", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { name, description, price, isActive } = req.body;
      
      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (price !== undefined) updateData.price = price.toString();
      if (isActive !== undefined) updateData.isActive = isActive;
      
      const product = await storage.updateProduct(id, updateData);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      res.json({ 
        message: "Product updated successfully", 
        product 
      });
    } catch (error) {
      console.error("Update product error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Health check
  app.get("/api/health", (req: Request, res: Response) => {
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      authenticated: !!req.session.userId 
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
