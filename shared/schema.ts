import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, real, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Subscription tier types
export const SUBSCRIPTION_TIERS = {
  free: {
    name: "Free",
    cardLimit: 100,
    multiCardScan: false,
    dualImageAnalysis: false,
    price: 0,
  },
  hobbyist: {
    name: "Hobbyist",
    cardLimit: 1000,
    multiCardScan: true,
    dualImageAnalysis: false,
    price: 9,
  },
  pro: {
    name: "Pro",
    cardLimit: -1, // unlimited
    multiCardScan: true,
    dualImageAnalysis: true,
    price: 29,
  },
} as const;

export type SubscriptionTier = keyof typeof SUBSCRIPTION_TIERS;

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  subscriptionTier: varchar("subscription_tier").default("free").notNull(),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  cardCount: integer("card_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export const cards = pgTable("cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  name: text("name").notNull(),
  
  // Basic identification
  sport: text("sport"),
  year: text("year"),
  player: text("player"),
  team: text("team"),
  brand: text("brand"),
  manufacturer: text("manufacturer"),
  
  // Categorization
  category: text("category"),
  subcategory: text("subcategory"),
  rarity: text("rarity"),
  
  // Set information
  set: text("set"),
  setNumber: text("set_number"),
  cardNumber: text("card_number"),
  
  // Variants and special features
  parallel: text("parallel"),
  variant: text("variant"),
  serialNumber: text("serial_number"),
  special: text("special").array(),
  
  // Condition and value
  condition: text("condition"),
  grade: text("grade"),
  estimatedValue: real("estimated_value"),
  
  // Market pricing
  marketPrice: real("market_price"),
  marketPriceSource: text("market_price_source"),
  marketPriceUpdatedAt: timestamp("market_price_updated_at"),
  
  // Images
  frontImageUrl: text("front_image_url"),
  backImageUrl: text("back_image_url"),
  
  scannedAt: timestamp("scanned_at").defaultNow(),
});

export const insertCardSchema = createInsertSchema(cards).omit({
  id: true,
  scannedAt: true,
});

export type InsertCard = z.infer<typeof insertCardSchema>;
export type Card = typeof cards.$inferSelect;
