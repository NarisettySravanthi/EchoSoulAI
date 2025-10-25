import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table - stores user authentication and profile
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name"),
  age: integer("age"),
  interests: text("interests"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Journal entries table - stores emotional journal entries
export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  entryType: text("entry_type").notNull(), // "text" | "voice" | "image"
  content: text("content").notNull(),
  emotion: text("emotion").notNull(), // "joy" | "sadness" | "hope" | "anxiety" | "peace" | "neutral"
  emotionScore: integer("emotion_score").notNull(), // 1-5 rating
  tags: text("tags").array(),
  isPrivate: integer("is_private").notNull().default(0), // 0 or 1 (boolean)
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Memories table - stores media files with unlock dates
export const memories = pgTable("memories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(), // "text" | "voice" | "image" | "video"
  title: text("title").notNull(),
  content: text("content"), // for text memories or file URLs
  fileName: text("file_name"),
  unlockDate: timestamp("unlock_date"),
  isUnlocked: integer("is_unlocked").notNull().default(1), // 0 or 1 (boolean)
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Letters table - messages to future self
export const letters = pgTable("letters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  deliveryDate: timestamp("delivery_date").notNull(),
  isDelivered: integer("is_delivered").notNull().default(0), // 0 or 1 (boolean)
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Chat messages table - stores AI chat history
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  chatMode: text("chat_mode").notNull(), // "younger" | "future"
  role: text("role").notNull(), // "user" | "assistant"
  content: text("content").notNull(),
  referencedEntries: text("referenced_entries").array(), // IDs of journal entries referenced
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Reflections table - AI-generated weekly summaries
export const reflections = pgTable("reflections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  weekStart: timestamp("week_start").notNull(),
  weekEnd: timestamp("week_end").notNull(),
  summary: text("summary").notNull(),
  insights: text("insights").array(),
  dominantEmotion: text("dominant_emotion"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas with validation
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  name: true,
  age: true,
  interests: true,
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries)
  .omit({
    id: true,
    userId: true,
    createdAt: true,
    emotion: true,
    emotionScore: true,
  })
  .extend({
    content: z.string().min(1, "Content is required"),
    entryType: z.enum(["text", "voice", "image"]),
    tags: z.array(z.string()).optional(),
    isPrivate: z.number().min(0).max(1).default(0),
  });

export const insertMemorySchema = createInsertSchema(memories)
  .omit({
    id: true,
    userId: true,
    createdAt: true,
    isUnlocked: true,
  })
  .extend({
    type: z.enum(["text", "voice", "image", "video"]),
    title: z.string().min(1, "Title is required"),
    unlockDate: z.string().optional(),
  });

export const insertLetterSchema = createInsertSchema(letters)
  .omit({
    id: true,
    userId: true,
    createdAt: true,
    isDelivered: true,
  })
  .extend({
    title: z.string().min(1, "Title is required"),
    content: z.string().min(1, "Content is required"),
    deliveryDate: z.string().min(1, "Delivery date is required"),
  });

export const insertChatMessageSchema = createInsertSchema(chatMessages)
  .omit({
    id: true,
    userId: true,
    createdAt: true,
    referencedEntries: true,
  })
  .extend({
    chatMode: z.enum(["younger", "future"]),
    content: z.string().min(1, "Message is required"),
  });

// Type exports
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginUser = z.infer<typeof loginSchema>;
export type User = typeof users.$inferSelect;

export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;

export type InsertMemory = z.infer<typeof insertMemorySchema>;
export type Memory = typeof memories.$inferSelect;

export type InsertLetter = z.infer<typeof insertLetterSchema>;
export type Letter = typeof letters.$inferSelect;

export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

export type Reflection = typeof reflections.$inferSelect;

// Additional types for frontend
export type EmotionType = "joy" | "sadness" | "hope" | "anxiety" | "peace" | "neutral";

export type DashboardStats = {
  totalEntries: number;
  currentStreak: number;
  dominantEmotion: EmotionType;
  upcomingLetters: number;
};

export type EmotionData = {
  date: string;
  emotion: EmotionType;
  score: number;
};
