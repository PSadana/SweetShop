import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, json, decimal, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// SKU Configuration table
export const skuConfigs = pgTable("sku_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  skuId: text("sku_id").notNull().unique(),
  sameDayCake: boolean("same_day_cake").default(false),
  personalizedCake: boolean("personalized_cake").default(false),
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
  options: json("options").$type<PersonalizationOptions>().default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Cart table
export const carts = pgTable("carts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cartId: text("cart_id").notNull().unique(),
  skuId: text("sku_id").notNull(),
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
  finalPrice: decimal("final_price", { precision: 10, scale: 2 }).notNull(),
  personalization: json("personalization").$type<PersonalizationSelection>().default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

// Orders table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: text("order_id").notNull().unique(),
  cartId: text("cart_id").notNull(),
  skuId: text("sku_id").notNull(),
  finalPrice: decimal("final_price", { precision: 10, scale: 2 }).notNull(),
  personalization: json("personalization").$type<PersonalizationSelection>().default({}),
  customerInfo: json("customer_info").$type<CustomerInfo>().default({}),
  status: text("status").notNull().default("pending"),
  specialInstructions: text("special_instructions"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Type definitions for JSON fields
export interface OverlaySettings {
  x: number;
  y: number;
  scale: number;
  layerOrder: number;
  font?: string;
}

export interface PersonalizationOption {
  enabled: boolean;
  values?: string[] | Record<string, any>;
  price: number;
  overlaySettings: OverlaySettings;
  maxLength?: number; // for text
  colors?: string[]; // for text/color options
  uploadEnabled?: boolean; // for image
  defaultValue?: any;
}

export interface PersonalizationOptions {
  text?: PersonalizationOption;
  image?: PersonalizationOption;
  shape?: PersonalizationOption;
  servings?: PersonalizationOption;
  flavor?: PersonalizationOption;
  cakeColor?: PersonalizationOption;
  toppings?: PersonalizationOption;
}

export interface PersonalizationSelection {
  text?: {
    value: string;
    color: string;
    font: string;
    price: number;
    overlaySettings: OverlaySettings;
  };
  image?: {
    url: string;
    price: number;
    overlaySettings: OverlaySettings;
  };
  shape?: {
    value: string;
    price: number;
    overlaySettings: OverlaySettings;
  };
  servings?: {
    value: string;
    size: string;
    price: number;
    overlaySettings: OverlaySettings;
  };
  flavor?: {
    values: string[];
    colors: string[];
    price: number;
    overlaySettings: OverlaySettings;
  };
  cakeColor?: {
    value: string;
    price: number;
    overlaySettings: OverlaySettings;
  };
  toppings?: {
    values: string[];
    positions: Array<{ x: number; y: number; scale: number }>;
    price: number;
    overlaySettings: OverlaySettings;
  };
}

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  deliveryDate: string;
}

// Zod schemas
export const insertSkuConfigSchema = createInsertSchema(skuConfigs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCartSchema = createInsertSchema(carts).omit({
  id: true,
  createdAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
});

// Export types
export type SkuConfig = typeof skuConfigs.$inferSelect;
export type InsertSkuConfig = z.infer<typeof insertSkuConfigSchema>;
export type Cart = typeof carts.$inferSelect;
export type InsertCart = z.infer<typeof insertCartSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
