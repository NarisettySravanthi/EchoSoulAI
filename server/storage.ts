import {
  type User,
  type InsertUser,
  type JournalEntry,
  type InsertJournalEntry,
  type Memory,
  type InsertMemory,
  type Letter,
  type InsertLetter,
  type ChatMessage,
  type InsertChatMessage,
  type Reflection,
  type DashboardStats,
  type EmotionData,
  type EmotionType,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Journal methods
  getJournalEntries(userId: string): Promise<JournalEntry[]>;
  getJournalEntry(id: string, userId: string): Promise<JournalEntry | undefined>;
  getRecentJournalEntries(userId: string, limit: number): Promise<JournalEntry[]>;
  createJournalEntry(entry: InsertJournalEntry & { userId: string; emotion: EmotionType; emotionScore: number }): Promise<JournalEntry>;

  // Memory methods
  getMemories(userId: string): Promise<Memory[]>;
  createMemory(memory: InsertMemory & { userId: string }): Promise<Memory>;

  // Letter methods
  getLetters(userId: string): Promise<Letter[]>;
  createLetter(letter: InsertLetter & { userId: string }): Promise<Letter>;

  // Chat methods
  getChatMessages(userId: string, chatMode: "younger" | "future"): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage & { userId: string; referencedEntries?: string[] }): Promise<ChatMessage>;

  // Reflection methods
  getLatestReflection(userId: string): Promise<Reflection | undefined>;
  createReflection(reflection: Omit<Reflection, "id" | "createdAt"> & { userId: string }): Promise<Reflection>;

  // Dashboard methods
  getDashboardStats(userId: string): Promise<DashboardStats>;
  getEmotionData(userId: string, days: number): Promise<EmotionData[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private journalEntries: Map<string, JournalEntry>;
  private memories: Map<string, Memory>;
  private letters: Map<string, Letter>;
  private chatMessages: Map<string, ChatMessage>;
  private reflections: Map<string, Reflection>;

  constructor() {
    this.users = new Map();
    this.journalEntries = new Map();
    this.memories = new Map();
    this.letters = new Map();
    this.chatMessages = new Map();
    this.reflections = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      name: insertUser.name || null,
      age: insertUser.age || null,
      interests: insertUser.interests || null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getJournalEntries(userId: string): Promise<JournalEntry[]> {
    return Array.from(this.journalEntries.values())
      .filter((entry) => entry.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getJournalEntry(id: string, userId: string): Promise<JournalEntry | undefined> {
    const entry = this.journalEntries.get(id);
    return entry && entry.userId === userId ? entry : undefined;
  }

  async getRecentJournalEntries(userId: string, limit: number): Promise<JournalEntry[]> {
    const entries = await this.getJournalEntries(userId);
    return entries.slice(0, limit);
  }

  async createJournalEntry(data: InsertJournalEntry & { userId: string; emotion: EmotionType; emotionScore: number }): Promise<JournalEntry> {
    const id = randomUUID();
    const entry: JournalEntry = {
      id,
      userId: data.userId,
      entryType: data.entryType,
      content: data.content,
      emotion: data.emotion,
      emotionScore: data.emotionScore,
      tags: data.tags || null,
      isPrivate: data.isPrivate || 0,
      createdAt: new Date(),
    };
    this.journalEntries.set(id, entry);
    return entry;
  }

  async getMemories(userId: string): Promise<Memory[]> {
    return Array.from(this.memories.values())
      .filter((memory) => memory.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createMemory(data: InsertMemory & { userId: string }): Promise<Memory> {
    const id = randomUUID();
    const memory: Memory = {
      id,
      userId: data.userId,
      type: data.type,
      title: data.title,
      content: data.content || null,
      fileName: data.fileName || null,
      unlockDate: data.unlockDate ? new Date(data.unlockDate) : null,
      isUnlocked: data.unlockDate ? 0 : 1,
      createdAt: new Date(),
    };
    this.memories.set(id, memory);
    return memory;
  }

  async getLetters(userId: string): Promise<Letter[]> {
    return Array.from(this.letters.values())
      .filter((letter) => letter.userId === userId)
      .sort((a, b) => new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime());
  }

  async createLetter(data: InsertLetter & { userId: string }): Promise<Letter> {
    const id = randomUUID();
    const letter: Letter = {
      id,
      userId: data.userId,
      title: data.title,
      content: data.content,
      deliveryDate: new Date(data.deliveryDate),
      isDelivered: 0,
      createdAt: new Date(),
    };
    this.letters.set(id, letter);
    return letter;
  }

  async getChatMessages(userId: string, chatMode: "younger" | "future"): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter((msg) => msg.userId === userId && msg.chatMode === chatMode)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async createChatMessage(data: InsertChatMessage & { userId: string; referencedEntries?: string[] }): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = {
      id,
      userId: data.userId,
      chatMode: data.chatMode,
      role: data.role,
      content: data.content,
      referencedEntries: data.referencedEntries || null,
      createdAt: new Date(),
    };
    this.chatMessages.set(id, message);
    return message;
  }

  async getLatestReflection(userId: string): Promise<Reflection | undefined> {
    const reflections = Array.from(this.reflections.values())
      .filter((ref) => ref.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return reflections[0];
  }

  async createReflection(data: Omit<Reflection, "id" | "createdAt"> & { userId: string }): Promise<Reflection> {
    const id = randomUUID();
    const reflection: Reflection = {
      id,
      userId: data.userId,
      weekStart: data.weekStart,
      weekEnd: data.weekEnd,
      summary: data.summary,
      insights: data.insights,
      dominantEmotion: data.dominantEmotion,
      createdAt: new Date(),
    };
    this.reflections.set(id, reflection);
    return reflection;
  }

  async getDashboardStats(userId: string): Promise<DashboardStats> {
    const entries = await this.getJournalEntries(userId);
    const letters = await this.getLetters(userId);

    // Calculate streak
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const sortedEntries = [...entries].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    for (let i = 0; i < sortedEntries.length; i++) {
      const entryDate = new Date(sortedEntries[i].createdAt);
      entryDate.setHours(0, 0, 0, 0);
      const daysDiff = Math.floor((today.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === streak) {
        streak++;
      } else if (daysDiff > streak) {
        break;
      }
    }

    // Calculate dominant emotion
    const emotionCounts: Record<string, number> = {};
    entries.forEach((entry) => {
      emotionCounts[entry.emotion] = (emotionCounts[entry.emotion] || 0) + 1;
    });

    const dominantEmotion = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1])[0]?.[0] as EmotionType || "neutral";

    // Count upcoming letters
    const upcomingLetters = letters.filter(
      (letter) => letter.isDelivered === 0 && new Date(letter.deliveryDate) > new Date()
    ).length;

    return {
      totalEntries: entries.length,
      currentStreak: streak,
      dominantEmotion,
      upcomingLetters,
    };
  }

  async getEmotionData(userId: string, days: number): Promise<EmotionData[]> {
    const entries = await this.getJournalEntries(userId);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const recentEntries = entries.filter(
      (entry) => new Date(entry.createdAt) >= cutoffDate
    );

    const dateMap: Record<string, { sum: number; count: number; emotion: EmotionType }> = {};

    recentEntries.forEach((entry) => {
      const date = new Date(entry.createdAt).toISOString().split("T")[0];
      if (!dateMap[date]) {
        dateMap[date] = { sum: 0, count: 0, emotion: entry.emotion as EmotionType };
      }
      dateMap[date].sum += entry.emotionScore;
      dateMap[date].count += 1;
    });

    return Object.entries(dateMap).map(([date, data]) => ({
      date,
      emotion: data.emotion,
      score: Math.round(data.sum / data.count),
    })).sort((a, b) => a.date.localeCompare(b.date));
  }
}

export const storage = new MemStorage();
