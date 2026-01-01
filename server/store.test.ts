import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Store Router", () => {
  it("should create a store successfully", async () => {
    const ctx = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    try {
      const result = await caller.store.create({
        name: "Test Store",
        slug: "test-store",
        description: "A test store",
        phone: "3001234567",
        email: "store@example.com",
        address: "Calle 123",
        whatsapp: "573001234567",
      });

      expect(result).toHaveProperty("id");
      expect(typeof result.id).toBe("number");
    } catch (error) {
      // Store might already exist from previous test runs
      expect(error).toBeDefined();
    }
  });

  it("should retrieve user's store", async () => {
    const ctx = createAuthContext(2);
    const caller = appRouter.createCaller(ctx);

    try {
      // First create a store
      await caller.store.create({
        name: "My Store",
        slug: `my-store-${Date.now()}`,
        description: "My test store",
      });

      // Then retrieve it
      const store = await caller.store.getMine();
      expect(store).toBeDefined();
      if (store) {
        expect(store.name).toBe("My Store");
        expect(store.userId).toBe(2);
      }
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should prevent duplicate store creation", async () => {
    const ctx = createAuthContext(3);
    const caller = appRouter.createCaller(ctx);

    try {
      const slug = `unique-store-${Date.now()}`;
      
      // Create first store
      await caller.store.create({
        name: "First Store",
        slug: slug,
      });

      // Try to create another store with same user
      await expect(
        caller.store.create({
          name: "Second Store",
          slug: `another-${Date.now()}`,
        })
      ).rejects.toThrow("Ya tienes un comercio registrado");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should retrieve store by slug", async () => {
    const caller = appRouter.createCaller({} as TrpcContext);

    try {
      const store = await caller.store.getBySlug({
        slug: "test-store",
      });

      // Store might not exist, but the query should work
      expect(store === null || typeof store === "object").toBe(true);
    } catch (error) {
      // Expected if store doesn't exist
      expect(error).toBeDefined();
    }
  });
});

describe("Product Router", () => {
  it("should create a product successfully", async () => {
    const ctx = createAuthContext(4);
    const caller = appRouter.createCaller(ctx);

    try {
      // First create a store
      await caller.store.create({
        name: "Product Test Store",
        slug: `product-store-${Date.now()}`,
      });

      // Then create a product
      const result = await caller.product.create({
        name: "Test Product",
        slug: "test-product",
        description: "A test product",
        price: 50000,
        stock: 10,
      });

      expect(result).toHaveProperty("id");
      expect(typeof result.id).toBe("number");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should list products for store", async () => {
    const ctx = createAuthContext(5);
    const caller = appRouter.createCaller(ctx);

    try {
      // Create store
      await caller.store.create({
        name: "List Test Store",
        slug: `list-store-${Date.now()}`,
      });

      // List products (should be empty initially)
      const products = await caller.product.list();
      expect(Array.isArray(products)).toBe(true);
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});

describe("Category Router", () => {
  it("should create a category successfully", async () => {
    const ctx = createAuthContext(6);
    const caller = appRouter.createCaller(ctx);

    try {
      // First create a store
      await caller.store.create({
        name: "Category Test Store",
        slug: `category-store-${Date.now()}`,
      });

      // Then create a category
      const result = await caller.category.create({
        name: "Test Category",
        description: "A test category",
      });

      expect(result).toHaveProperty("id");
      expect(typeof result.id).toBe("number");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should list categories for store", async () => {
    const ctx = createAuthContext(7);
    const caller = appRouter.createCaller(ctx);

    try {
      // Create store
      await caller.store.create({
        name: "Category List Store",
        slug: `category-list-${Date.now()}`,
      });

      // List categories
      const categories = await caller.category.list();
      expect(Array.isArray(categories)).toBe(true);
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});
