import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSkuConfigSchema, insertCartSchema, insertOrderSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // SKU Config routes
  app.get("/api/sku-configs", async (req, res) => {
    try {
      const configs = await storage.getAllSkuConfigs();
      res.json(configs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch SKU configs" });
    }
  });

  app.get("/api/sku-configs/:skuId", async (req, res) => {
    try {
      const config = await storage.getSkuConfig(req.params.skuId);
      if (!config) {
        return res.status(404).json({ message: "SKU config not found" });
      }
      res.json(config);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch SKU config" });
    }
  });

  app.post("/api/sku-configs", async (req, res) => {
    try {
      const validatedData = insertSkuConfigSchema.parse(req.body);
      const config = await storage.createSkuConfig(validatedData);
      res.status(201).json(config);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create SKU config" });
    }
  });

  app.put("/api/sku-configs/:skuId", async (req, res) => {
    try {
      const validatedData = insertSkuConfigSchema.partial().parse(req.body);
      const config = await storage.updateSkuConfig(req.params.skuId, validatedData);
      if (!config) {
        return res.status(404).json({ message: "SKU config not found" });
      }
      res.json(config);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update SKU config" });
    }
  });

  app.delete("/api/sku-configs/:skuId", async (req, res) => {
    try {
      const deleted = await storage.deleteSkuConfig(req.params.skuId);
      if (!deleted) {
        return res.status(404).json({ message: "SKU config not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete SKU config" });
    }
  });

  // Cart routes
  app.get("/api/carts/:cartId", async (req, res) => {
    try {
      const cart = await storage.getCart(req.params.cartId);
      if (!cart) {
        return res.status(404).json({ message: "Cart not found" });
      }
      res.json(cart);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post("/api/carts", async (req, res) => {
    try {
      const validatedData = insertCartSchema.parse(req.body);
      const cart = await storage.createCart(validatedData);
      res.status(201).json(cart);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create cart" });
    }
  });

  app.put("/api/carts/:cartId", async (req, res) => {
    try {
      const validatedData = insertCartSchema.partial().parse(req.body);
      const cart = await storage.updateCart(req.params.cartId, validatedData);
      if (!cart) {
        return res.status(404).json({ message: "Cart not found" });
      }
      res.json(cart);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update cart" });
    }
  });

  // Order routes
  app.get("/api/orders", async (req, res) => {
    try {
      const { status } = req.query;
      let orders;
      if (status && typeof status === 'string') {
        orders = await storage.getOrdersByStatus(status);
      } else {
        orders = await storage.getAllOrders();
      }
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:orderId", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const validatedData = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(validatedData);
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.put("/api/orders/:orderId", async (req, res) => {
    try {
      const validatedData = insertOrderSchema.partial().parse(req.body);
      const order = await storage.updateOrder(req.params.orderId, validatedData);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update order" });
    }
  });

  app.delete("/api/orders/:orderId", async (req, res) => {
    try {
      const deleted = await storage.deleteOrder(req.params.orderId);
      if (!deleted) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete order" });
    }
  });

  // Calculate pricing endpoint
  app.post("/api/calculate-price", async (req, res) => {
    try {
      const { skuId, personalization } = req.body;
      const config = await storage.getSkuConfig(skuId);
      
      if (!config) {
        return res.status(404).json({ message: "SKU config not found" });
      }

      let totalPrice = parseFloat(config.basePrice);
      
      // Add personalization option prices
      if (personalization && config.options) {
        Object.entries(personalization).forEach(([key, value]: [string, any]) => {
          if (value && config.options?.[key as keyof typeof config.options]) {
            totalPrice += value.price || 0;
          }
        });
      }

      res.json({ totalPrice: totalPrice.toFixed(2) });
    } catch (error) {
      res.status(500).json({ message: "Failed to calculate price" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
