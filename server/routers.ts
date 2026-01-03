import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Routers de comercios
  store: router({
    // Obtener comercio del usuario actual
    getMine: protectedProcedure.query(async ({ ctx }) => {
      const { getStoreByUserId } = await import("./db");
      return getStoreByUserId(ctx.user.id);
    }),
    
    // Crear comercio
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
        description: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        address: z.string().optional(),
        whatsapp: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { createStore, getStoreBySlug, getStoreByUserId } = await import("./db");
        
        // Verificar que el usuario no tenga ya un comercio
        const existingStore = await getStoreByUserId(ctx.user.id);
        if (existingStore) {
          throw new Error("Ya tienes un comercio registrado");
        }
        
        // Verificar que el slug no esté en uso
        const slugExists = await getStoreBySlug(input.slug);
        if (slugExists) {
          throw new Error("Este nombre de subdominio ya está en uso");
        }
        
        const storeId = await createStore({
          userId: ctx.user.id,
          ...input,
        });
        
        return { id: storeId };
      }),
    
    // Actualizar comercio
    update: protectedProcedure
      .input(z.object({
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        address: z.string().optional(),
        whatsapp: z.string().optional(),
        logo: z.string().optional(),
        headerBanner: z.string().optional(),
        primaryColor: z.string().optional(),
        secondaryColor: z.string().optional(),
        watermarkText: z.string().optional(),
        watermarkEnabled: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { getStoreByUserId, updateStore } = await import("./db");
        
        const store = await getStoreByUserId(ctx.user.id);
        if (!store) {
          throw new Error("No tienes un comercio registrado");
        }
        
        await updateStore(store.id, input);
        return { success: true };
      }),
      
    // Obtener comercio por slug (público)
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const { getStoreBySlug } = await import("./db");
        return getStoreBySlug(input.slug);
      }),
  }),
  
  // Routers de categorías
  category: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getStoreByUserId, getStoreCategories } = await import("./db");
      const store = await getStoreByUserId(ctx.user.id);
      if (!store) return [];
      return getStoreCategories(store.id);
    }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        displayOrder: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { getStoreByUserId, createCategory } = await import("./db");
        const store = await getStoreByUserId(ctx.user.id);
        if (!store) throw new Error("No tienes un comercio registrado");
        
        const categoryId = await createCategory({
          storeId: store.id,
          ...input,
        });
        return { id: categoryId };
      }),
      
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        displayOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { updateCategory } = await import("./db");
        const { id, ...data } = input;
        await updateCategory(id, data);
        return { success: true };
      }),
      
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { deleteCategory } = await import("./db");
        await deleteCategory(input.id);
        return { success: true };
      }),
  }),
  
  // Routers de productos
  product: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getStoreByUserId, getStoreProducts } = await import("./db");
      const store = await getStoreByUserId(ctx.user.id);
      if (!store) return [];
      return getStoreProducts(store.id);
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const { getProductById } = await import("./db");
        return getProductById(input.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
        benefits: z.string().optional(),
        price: z.number().min(0),
        compareAtPrice: z.number().optional(),
        stock: z.number().default(0),
        sku: z.string().optional(),
        categoryId: z.number().optional(),
        isActive: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { getStoreByUserId, createProduct } = await import("./db");
        const store = await getStoreByUserId(ctx.user.id);
        if (!store) throw new Error("No tienes un comercio registrado");
        
        const productId = await createProduct({
          storeId: store.id,
          ...input,
        });
        return { id: productId };
      }),
      
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        slug: z.string().optional(),
        description: z.string().optional(),
        benefits: z.string().optional(),
        price: z.number().optional(),
        compareAtPrice: z.number().optional(),
        stock: z.number().optional(),
        sku: z.string().optional(),
        categoryId: z.number().optional(),
        isActive: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { updateProduct } = await import("./db");
        const { id, ...data } = input;
        await updateProduct(id, data);
        return { success: true };
      }),
      
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { deleteProduct } = await import("./db");
        await deleteProduct(input.id);
        return { success: true };
      }),

    generateDescription: publicProcedure
      .input(z.object({
        productName: z.string(),
        imageUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { generateProductDescription } = await import("./ai-service");
        const description = await generateProductDescription(
          input.productName,
          input.imageUrl
        );
        return { description };
      }),

    generateBenefits: publicProcedure
      .input(z.object({
        productName: z.string(),
        description: z.string(),
      }))
      .mutation(async ({ input }) => {
        const { generateProductBenefits } = await import("./ai-service");
        const benefits = await generateProductBenefits(
          input.productName,
          input.description
        );
        return { benefits };
      }),

    saveImages: protectedProcedure
      .input(z.object({
        productId: z.number(),
        images: z.array(z.string()),
      }))
      .mutation(async ({ ctx, input }) => {
        const { getStoreByUserId, getProductById, createProductImage, deleteProductImage, getProductImages } = await import("./db");
        const store = await getStoreByUserId(ctx.user.id);
        if (!store) throw new Error("No tienes un comercio registrado");
        
        const product = await getProductById(input.productId);
        if (!product || product.storeId !== store.id) {
          throw new Error("No tienes permiso para editar este producto");
        }
        
        const existingImages = await getProductImages(input.productId);
        for (const img of existingImages) {
          await deleteProductImage(img.id);
        }
        
        for (let i = 0; i < input.images.length; i++) {
          const url = input.images[i];
          const fileKey = url.split('/').pop() || `image-${i}`;
          await createProductImage({
            productId: input.productId,
            url: url,
            fileKey: fileKey,
            displayOrder: i,
          });
        }
        
        return { success: true };
      }),
  }),

  order: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getStoreByUserId, getStoreOrders } = await import("./db");
      const store = await getStoreByUserId(ctx.user.id);
      if (!store) return [];
      return getStoreOrders(store.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
