import { type SkuConfig, type InsertSkuConfig, type Cart, type InsertCart, type Order, type InsertOrder } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // SKU Config operations
  getSkuConfig(skuId: string): Promise<SkuConfig | undefined>;
  getAllSkuConfigs(): Promise<SkuConfig[]>;
  createSkuConfig(config: InsertSkuConfig): Promise<SkuConfig>;
  updateSkuConfig(skuId: string, config: Partial<InsertSkuConfig>): Promise<SkuConfig | undefined>;
  deleteSkuConfig(skuId: string): Promise<boolean>;
  
  // Cart operations
  getCart(cartId: string): Promise<Cart | undefined>;
  createCart(cart: InsertCart): Promise<Cart>;
  updateCart(cartId: string, cart: Partial<InsertCart>): Promise<Cart | undefined>;
  deleteCart(cartId: string): Promise<boolean>;
  
  // Order operations
  getOrder(orderId: string): Promise<Order | undefined>;
  getAllOrders(): Promise<Order[]>;
  getOrdersByStatus(status: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(orderId: string, order: Partial<InsertOrder>): Promise<Order | undefined>;
  deleteOrder(orderId: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private skuConfigs: Map<string, SkuConfig>;
  private carts: Map<string, Cart>;
  private orders: Map<string, Order>;

  constructor() {
    this.skuConfigs = new Map();
    this.carts = new Map();
    this.orders = new Map();
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const sampleSkuConfig: SkuConfig = {
      id: randomUUID(),
      skuId: "CAKE-BIRTH-001",
      sameDayCake: false,
      personalizedCake: true,
      basePrice: "32.99",
      options: {
        text: {
          enabled: true,
          values: [],
          price: 5.00,
          overlaySettings: { x: 0.5, y: 0.4, scale: 1, layerOrder: 3 },
          maxLength: 50,
          colors: ["#E91E63", "#2196F3", "#4CAF50", "#9C27B0"],
        },
        shape: {
          enabled: true,
          values: ["Round", "Square", "Heart"],
          price: 0,
          overlaySettings: { x: 0, y: 0, scale: 1, layerOrder: 1 },
          defaultValue: "Round",
        },
        servings: {
          enabled: true,
          values: [
            { size: "6\"", serves: "4-6", price: 32.99 },
            { size: "8\"", serves: "8-10", price: 45.99 },
            { size: "10\"", serves: "12-15", price: 65.99 }
          ],
          price: 0,
          overlaySettings: { x: 0, y: 0, scale: 1, layerOrder: 1 },
          defaultValue: "8\"",
        },
        flavor: {
          enabled: true,
          values: [
            { name: "Chocolate", price: 0, color: "#8B4513" },
            { name: "Vanilla", price: 2, color: "#F5DEB3" },
            { name: "Red Velvet", price: 5, color: "#DC143C" },
            { name: "Lemon", price: 3, color: "#FFFF00" }
          ],
          price: 0,
          overlaySettings: { x: 0, y: 0, scale: 1, layerOrder: 1 },
        },
        toppings: {
          enabled: true,
          values: [
            { name: "Birthday Candles", price: 3.00, icon: "🕯️" },
            { name: "Sugar Flowers", price: 8.00, icon: "🌸" },
            { name: "Rainbow Sprinkles", price: 2.00, icon: "🌈" },
            { name: "Chocolate Drizzle", price: 4.00, icon: "🍫" }
          ],
          price: 0,
          overlaySettings: { x: 0.5, y: 0.3, scale: 1, layerOrder: 2 },
        }
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.skuConfigs.set(sampleSkuConfig.skuId, sampleSkuConfig);
  }

  // SKU Config operations
  async getSkuConfig(skuId: string): Promise<SkuConfig | undefined> {
    return this.skuConfigs.get(skuId);
  }

  async getAllSkuConfigs(): Promise<SkuConfig[]> {
    return Array.from(this.skuConfigs.values());
  }

  async createSkuConfig(config: InsertSkuConfig): Promise<SkuConfig> {
    const id = randomUUID();
    const skuConfig: SkuConfig = {
      ...config,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.skuConfigs.set(config.skuId, skuConfig);
    return skuConfig;
  }

  async updateSkuConfig(skuId: string, config: Partial<InsertSkuConfig>): Promise<SkuConfig | undefined> {
    const existing = this.skuConfigs.get(skuId);
    if (!existing) return undefined;
    
    const updated: SkuConfig = {
      ...existing,
      ...config,
      updatedAt: new Date(),
    };
    this.skuConfigs.set(skuId, updated);
    return updated;
  }

  async deleteSkuConfig(skuId: string): Promise<boolean> {
    return this.skuConfigs.delete(skuId);
  }

  // Cart operations
  async getCart(cartId: string): Promise<Cart | undefined> {
    return this.carts.get(cartId);
  }

  async createCart(cart: InsertCart): Promise<Cart> {
    const id = randomUUID();
    const newCart: Cart = {
      ...cart,
      id,
      createdAt: new Date(),
    };
    this.carts.set(cart.cartId, newCart);
    return newCart;
  }

  async updateCart(cartId: string, cart: Partial<InsertCart>): Promise<Cart | undefined> {
    const existing = this.carts.get(cartId);
    if (!existing) return undefined;
    
    const updated: Cart = { ...existing, ...cart };
    this.carts.set(cartId, updated);
    return updated;
  }

  async deleteCart(cartId: string): Promise<boolean> {
    return this.carts.delete(cartId);
  }

  // Order operations
  async getOrder(orderId: string): Promise<Order | undefined> {
    return this.orders.get(orderId);
  }

  async getAllOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getOrdersByStatus(status: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => order.status === status);
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const newOrder: Order = {
      ...order,
      id,
      createdAt: new Date(),
    };
    this.orders.set(order.orderId, newOrder);
    return newOrder;
  }

  async updateOrder(orderId: string, order: Partial<InsertOrder>): Promise<Order | undefined> {
    const existing = this.orders.get(orderId);
    if (!existing) return undefined;
    
    const updated: Order = { ...existing, ...order };
    this.orders.set(orderId, updated);
    return updated;
  }

  async deleteOrder(orderId: string): Promise<boolean> {
    return this.orders.delete(orderId);
  }
}

export const storage = new MemStorage();
