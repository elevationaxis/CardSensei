import { users, cards, type User, type UpsertUser, type Card, type InsertCard } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

export type ScanTaskStatus = 'queued' | 'processing' | 'completed' | 'failed';
export type BulkScanJobStatus = 'queued' | 'processing' | 'completed' | 'failed';

export interface CardScanTask {
  id: string;
  jobId: string;
  imagePath: string;
  backImagePath?: string;
  status: ScanTaskStatus;
  cardData: InsertCard | null;
  error: string | null;
  attempts: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BulkScanJob {
  id: string;
  status: BulkScanJobStatus;
  totalCards: number;
  completedCards: number;
  failedCards: number;
  errors: Array<{ taskId: string; error: string }>;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserCardCount(userId: string, count: number): Promise<void>;
  updateUserSubscription(userId: string, tier: string, stripeCustomerId?: string, stripeSubscriptionId?: string): Promise<void>;
  
  createCard(card: InsertCard): Promise<Card>;
  getCards(): Promise<Card[]>;
  getCardsByUser(userId: string): Promise<Card[]>;
  getCard(id: string): Promise<Card | undefined>;
  updateCard(id: string, updates: Partial<InsertCard>): Promise<Card | undefined>;
  deleteCard(id: string): Promise<boolean>;
  getCardCountByUser(userId: string): Promise<number>;
  
  createBulkScanJob(): Promise<BulkScanJob>;
  getBulkScanJob(jobId: string): Promise<BulkScanJob | undefined>;
  updateBulkScanJob(jobId: string, updates: Partial<BulkScanJob>): Promise<BulkScanJob | undefined>;
  createScanTask(jobId: string, imagePath: string, backImagePath?: string): Promise<CardScanTask>;
  getScanTask(taskId: string): Promise<CardScanTask | undefined>;
  getScanTasksByJob(jobId: string): Promise<CardScanTask[]>;
  updateScanTask(taskId: string, updates: Partial<CardScanTask>): Promise<CardScanTask | undefined>;
}

export class DatabaseStorage implements IStorage {
  private bulkScanJobs: Map<string, BulkScanJob> = new Map();
  private scanTasks: Map<string, CardScanTask> = new Map();
  
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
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

  async updateUserCardCount(userId: string, count: number): Promise<void> {
    await db
      .update(users)
      .set({ cardCount: count, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async updateUserSubscription(userId: string, tier: string, stripeCustomerId?: string, stripeSubscriptionId?: string): Promise<void> {
    await db
      .update(users)
      .set({ 
        subscriptionTier: tier, 
        stripeCustomerId: stripeCustomerId || undefined,
        stripeSubscriptionId: stripeSubscriptionId || undefined,
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId));
  }

  async createCard(insertCard: InsertCard): Promise<Card> {
    const [card] = await db
      .insert(cards)
      .values(insertCard)
      .returning();
    return card;
  }

  async getCards(): Promise<Card[]> {
    return await db
      .select()
      .from(cards)
      .orderBy(desc(cards.scannedAt));
  }

  async getCardsByUser(userId: string): Promise<Card[]> {
    return await db
      .select()
      .from(cards)
      .where(eq(cards.userId, userId))
      .orderBy(desc(cards.scannedAt));
  }

  async getCardCountByUser(userId: string): Promise<number> {
    const result = await db
      .select()
      .from(cards)
      .where(eq(cards.userId, userId));
    return result.length;
  }

  async getCard(id: string): Promise<Card | undefined> {
    const [card] = await db.select().from(cards).where(eq(cards.id, id));
    return card || undefined;
  }

  async updateCard(id: string, updates: Partial<InsertCard>): Promise<Card | undefined> {
    const [card] = await db
      .update(cards)
      .set(updates)
      .where(eq(cards.id, id))
      .returning();
    return card || undefined;
  }

  async deleteCard(id: string): Promise<boolean> {
    const result = await db.delete(cards).where(eq(cards.id, id)).returning();
    return result.length > 0;
  }
  
  async createBulkScanJob(): Promise<BulkScanJob> {
    const job: BulkScanJob = {
      id: randomUUID(),
      status: 'queued',
      totalCards: 0,
      completedCards: 0,
      failedCards: 0,
      errors: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.bulkScanJobs.set(job.id, job);
    return job;
  }
  
  async getBulkScanJob(jobId: string): Promise<BulkScanJob | undefined> {
    return this.bulkScanJobs.get(jobId);
  }
  
  async updateBulkScanJob(jobId: string, updates: Partial<BulkScanJob>): Promise<BulkScanJob | undefined> {
    const job = this.bulkScanJobs.get(jobId);
    if (!job) return undefined;
    
    const updated = { ...job, ...updates, updatedAt: new Date() };
    this.bulkScanJobs.set(jobId, updated);
    return updated;
  }
  
  async createScanTask(jobId: string, imagePath: string, backImagePath?: string): Promise<CardScanTask> {
    const task: CardScanTask = {
      id: randomUUID(),
      jobId,
      imagePath,
      backImagePath,
      status: 'queued',
      cardData: null,
      error: null,
      attempts: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.scanTasks.set(task.id, task);
    return task;
  }
  
  async getScanTask(taskId: string): Promise<CardScanTask | undefined> {
    return this.scanTasks.get(taskId);
  }
  
  async getScanTasksByJob(jobId: string): Promise<CardScanTask[]> {
    return Array.from(this.scanTasks.values()).filter(task => task.jobId === jobId);
  }
  
  async updateScanTask(taskId: string, updates: Partial<CardScanTask>): Promise<CardScanTask | undefined> {
    const task = this.scanTasks.get(taskId);
    if (!task) return undefined;
    
    const updated = { ...task, ...updates, updatedAt: new Date() };
    this.scanTasks.set(taskId, updated);
    return updated;
  }
}

export const storage = new DatabaseStorage();
