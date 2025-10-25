import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeEmotion, generateChatResponse, generateWeeklyReflection } from "./ai";
import {
  insertUserSchema,
  loginSchema,
  insertJournalEntrySchema,
  insertMemorySchema,
  insertLetterSchema,
  insertChatMessageSchema,
} from "@shared/schema";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "echosoul-jwt-secret-change-in-production";

// Extended Request type with userId
interface AuthRequest extends Request {
  userId?: string;
}

// JWT middleware
function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ ok: false, message: "Not authenticated" });
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ ok: false, message: "Invalid or expired token" });
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // ========================================
  // AUTH ROUTES
  // ========================================

  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    try {
      const validatedData = insertUserSchema.extend({
        password: loginSchema.shape.password,
      }).parse(req.body);

      const existingUser = await storage.getUserByUsername(validatedData.username);
      if (existingUser) {
        return res.status(400).json({ ok: false, message: "Username already exists" });
      }

      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
      
      return res.json({ 
        ok: true, 
        user: { id: user.id, username: user.username, name: user.name },
        token 
      });
    } catch (error: any) {
      console.error("Signup error:", error);
      return res.status(400).json({ ok: false, message: error.message || "Signup failed" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = loginSchema.parse(req.body);

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ ok: false, message: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ ok: false, message: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });

      return res.json({ 
        ok: true, 
        user: { id: user.id, username: user.username, name: user.name },
        token 
      });
    } catch (error: any) {
      console.error("Login error:", error);
      return res.status(400).json({ ok: false, message: error.message || "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    // With JWT, logout is handled client-side by removing the token
    return res.json({ ok: true });
  });

  // ========================================
  // USER ROUTES
  // ========================================

  app.get("/api/user", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ ok: false, message: "User not found" });
      }

      const { password, ...userWithoutPassword } = user;
      return res.json(userWithoutPassword);
    } catch (error: any) {
      console.error("Get user error:", error);
      return res.status(500).json({ ok: false, message: "Failed to fetch user" });
    }
  });

  // ========================================
  // JOURNAL ROUTES
  // ========================================

  app.get("/api/journal", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const entries = await storage.getJournalEntries(req.userId!);
      return res.json(entries);
    } catch (error: any) {
      console.error("Get journal entries error:", error);
      return res.status(500).json({ ok: false, message: "Failed to fetch entries" });
    }
  });

  app.get("/api/journal/recent", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const entries = await storage.getRecentJournalEntries(req.userId!, 6);
      return res.json(entries);
    } catch (error: any) {
      console.error("Get recent entries error:", error);
      return res.status(500).json({ ok: false, message: "Failed to fetch recent entries" });
    }
  });

  app.post("/api/journal", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const validatedData = insertJournalEntrySchema.parse(req.body);

      // Use AI to analyze emotion
      const emotionAnalysis = await analyzeEmotion(validatedData.content);

      const entry = await storage.createJournalEntry({
        ...validatedData,
        userId: req.userId!,
        emotion: emotionAnalysis.emotion,
        emotionScore: emotionAnalysis.score,
      });

      return res.json(entry);
    } catch (error: any) {
      console.error("Create journal entry error:", error);
      return res.status(400).json({ ok: false, message: error.message || "Failed to create entry" });
    }
  });

  // ========================================
  // MEMORY ROUTES
  // ========================================

  app.get("/api/memories", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const memories = await storage.getMemories(req.userId!);
      return res.json(memories);
    } catch (error: any) {
      console.error("Get memories error:", error);
      return res.status(500).json({ ok: false, message: "Failed to fetch memories" });
    }
  });

  app.post("/api/memories", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const validatedData = insertMemorySchema.parse(req.body);

      const memory = await storage.createMemory({
        ...validatedData,
        userId: req.userId!,
      });

      return res.json(memory);
    } catch (error: any) {
      console.error("Create memory error:", error);
      return res.status(400).json({ ok: false, message: error.message || "Failed to create memory" });
    }
  });

  // ========================================
  // LETTER ROUTES
  // ========================================

  app.get("/api/letters", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const letters = await storage.getLetters(req.userId!);
      return res.json(letters);
    } catch (error: any) {
      console.error("Get letters error:", error);
      return res.status(500).json({ ok: false, message: "Failed to fetch letters" });
    }
  });

  app.post("/api/letters", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const validatedData = insertLetterSchema.parse(req.body);

      const letter = await storage.createLetter({
        ...validatedData,
        userId: req.userId!,
      });

      return res.json(letter);
    } catch (error: any) {
      console.error("Create letter error:", error);
      return res.status(400).json({ ok: false, message: error.message || "Failed to create letter" });
    }
  });

  // ========================================
  // CHAT ROUTES
  // ========================================

  app.get("/api/chat/:mode", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const chatMode = req.params.mode as "younger" | "future";
      if (chatMode !== "younger" && chatMode !== "future") {
        return res.status(400).json({ ok: false, message: "Invalid chat mode" });
      }

      const messages = await storage.getChatMessages(req.userId!, chatMode);
      return res.json(messages);
    } catch (error: any) {
      console.error("Get chat messages error:", error);
      return res.status(500).json({ ok: false, message: "Failed to fetch chat messages" });
    }
  });

  app.post("/api/chat", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const validatedData = insertChatMessageSchema.parse(req.body);

      // Save user message
      const userMessage = await storage.createChatMessage({
        ...validatedData,
        role: "user",
        userId: req.userId!,
      });

      // Get journal entries for context
      const journalEntries = await storage.getJournalEntries(req.userId!);
      
      // Get conversation history
      const conversationHistory = await storage.getChatMessages(req.userId!, validatedData.chatMode);
      const history = conversationHistory.map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      // Generate AI response
      const { response, referencedEntries } = await generateChatResponse(
        validatedData.chatMode,
        validatedData.content,
        journalEntries,
        history
      );

      // Save AI response
      const aiMessage = await storage.createChatMessage({
        chatMode: validatedData.chatMode,
        role: "assistant",
        content: response,
        userId: req.userId!,
        referencedEntries,
      });

      return res.json({ userMessage, aiMessage });
    } catch (error: any) {
      console.error("Chat error:", error);
      return res.status(400).json({ ok: false, message: error.message || "Failed to process chat" });
    }
  });

  // ========================================
  // DASHBOARD ROUTES
  // ========================================

  app.get("/api/dashboard/stats", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const stats = await storage.getDashboardStats(req.userId!);
      return res.json(stats);
    } catch (error: any) {
      console.error("Get dashboard stats error:", error);
      return res.status(500).json({ ok: false, message: "Failed to fetch stats" });
    }
  });

  app.get("/api/dashboard/emotions", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const emotionData = await storage.getEmotionData(req.userId!, 30);
      return res.json(emotionData);
    } catch (error: any) {
      console.error("Get emotion data error:", error);
      return res.status(500).json({ ok: false, message: "Failed to fetch emotion data" });
    }
  });

  // ========================================
  // REFLECTION ROUTES
  // ========================================

  app.get("/api/reflection/latest", requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const reflection = await storage.getLatestReflection(req.userId!);
      
      // If no reflection or old reflection, generate a new one
      if (!reflection || (new Date().getTime() - new Date(reflection.createdAt).getTime()) > 7 * 24 * 60 * 60 * 1000) {
        const journalEntries = await storage.getJournalEntries(req.userId!);
        
        // Get entries from the past week
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const recentEntries = journalEntries.filter(
          entry => new Date(entry.createdAt) >= weekAgo
        );

        if (recentEntries.length > 0) {
          const aiReflection = await generateWeeklyReflection(recentEntries);
          
          const newReflection = await storage.createReflection({
            userId: req.userId!,
            weekStart: weekAgo,
            weekEnd: new Date(),
            summary: aiReflection.summary,
            insights: aiReflection.insights,
            dominantEmotion: aiReflection.dominantEmotion,
          });

          return res.json(newReflection);
        }
      }

      return res.json(reflection || null);
    } catch (error: any) {
      console.error("Get reflection error:", error);
      return res.status(500).json({ ok: false, message: "Failed to fetch reflection" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
