import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeCardImage, analyzeCardImageSingle } from "./gemini";
import { insertCardSchema, SUBSCRIPTION_TIERS, type SubscriptionTier } from "@shared/schema";
import multer from "multer";
import { parse } from "csv-parse/sync";
import { processBulkScanJob } from "./bulkScanWorker";
import { detectAndCropCards, cropManualRegions } from "./cardDetection";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { fetchPokemonCardPrice, updateCardWithMarketPrice } from "./pokemonPricing";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Get actual card count
      const cardCount = await storage.getCardCountByUser(userId);
      
      // Get tier info
      const tier = user.subscriptionTier as SubscriptionTier;
      const tierInfo = SUBSCRIPTION_TIERS[tier] || SUBSCRIPTION_TIERS.free;
      
      res.json({
        ...user,
        cardCount,
        tierInfo: {
          ...tierInfo,
          isAtLimit: tierInfo.cardLimit !== -1 && cardCount >= tierInfo.cardLimit,
          cardsRemaining: tierInfo.cardLimit === -1 ? -1 : Math.max(0, tierInfo.cardLimit - cardCount),
        }
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Subscription info endpoint (public)
  app.get('/api/subscription/tiers', (req, res) => {
    res.json(SUBSCRIPTION_TIERS);
  });
  app.post("/api/scan", upload.fields([
    { name: "frontImage", maxCount: 1 },
    { name: "backImage", maxCount: 1 }
  ]), async (req: any, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      if (!files.frontImage || !files.backImage) {
        return res.status(400).json({ 
          error: "Both front and back images are required" 
        });
      }

      const frontImage = files.frontImage[0];
      const backImage = files.backImage[0];

      const frontBase64 = frontImage.buffer.toString("base64");
      const frontMimeType = frontImage.mimetype;
      const backBase64 = backImage.buffer.toString("base64");
      const backMimeType = backImage.mimetype;

      const analysis = await analyzeCardImage(
        frontBase64, 
        frontMimeType,
        backBase64,
        backMimeType
      );

      const frontImageUrl = `data:${frontMimeType};base64,${frontBase64}`;
      const backImageUrl = `data:${backMimeType};base64,${backBase64}`;
      
      // Get userId if authenticated
      const userId = req.user?.claims?.sub || null;
      
      const cardData = {
        ...analysis,
        frontImageUrl,
        backImageUrl,
        userId
      };

      const validatedCard = insertCardSchema.parse(cardData);
      const card = await storage.createCard(validatedCard);

      res.json(card);
    } catch (error) {
      console.error("Card scan error:", error);
      
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      
      if (errorMessage.includes("Provided image is not valid") || 
          errorMessage.includes("INVALID_ARGUMENT")) {
        return res.status(400).json({ 
          error: "Invalid card images", 
          details: "Please upload clear photos of actual trading cards. Make sure the images show the full card front and back with good lighting." 
        });
      }
      
      if (errorMessage.includes("AI failed to analyze")) {
        return res.status(400).json({ 
          error: "Analysis failed", 
          details: errorMessage 
        });
      }
      
      res.status(500).json({ 
        error: "Failed to scan card", 
        details: errorMessage
      });
    }
  });

  app.post("/api/cards", async (req: any, res) => {
    try {
      // Get userId if authenticated
      const userId = req.user?.claims?.sub || null;
      const cardData = { ...req.body, userId };
      
      const validatedCard = insertCardSchema.parse(cardData);
      const card = await storage.createCard(validatedCard);
      res.json(card);
    } catch (error) {
      console.error("Create card error:", error);
      res.status(400).json({ 
        error: "Failed to create card",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.get("/api/cards", async (req: any, res) => {
    try {
      // If user is authenticated, return only their cards
      if (req.user?.claims?.sub) {
        const cards = await storage.getCardsByUser(req.user.claims.sub);
        res.json(cards);
      } else {
        // For unauthenticated users, return empty array (they need to sign in)
        res.json([]);
      }
    } catch (error) {
      console.error("Get cards error:", error);
      res.status(500).json({ error: "Failed to retrieve cards" });
    }
  });

  app.get("/api/cards/:id", async (req, res) => {
    try {
      const card = await storage.getCard(req.params.id);
      if (!card) {
        return res.status(404).json({ error: "Card not found" });
      }
      res.json(card);
    } catch (error) {
      console.error("Get card error:", error);
      res.status(500).json({ error: "Failed to retrieve card" });
    }
  });

  app.patch("/api/cards/:id", async (req, res) => {
    try {
      const updates = insertCardSchema.partial().parse(req.body);
      const card = await storage.updateCard(req.params.id, updates);
      if (!card) {
        return res.status(404).json({ error: "Card not found" });
      }
      res.json(card);
    } catch (error) {
      console.error("Update card error:", error);
      res.status(400).json({ 
        error: "Failed to update card",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.delete("/api/cards/:id", async (req, res) => {
    try {
      const success = await storage.deleteCard(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Card not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Delete card error:", error);
      res.status(500).json({ error: "Failed to delete card" });
    }
  });

  // Pokemon TCG Pricing API
  app.get("/api/pricing/pokemon", async (req, res) => {
    try {
      const { name, setNumber, rarity } = req.query;
      
      if (!name || typeof name !== "string") {
        return res.status(400).json({ error: "Card name is required" });
      }

      const query = setNumber ? `${name} ${setNumber}` : name;
      const result = await fetchPokemonCardPrice(query, rarity as string | undefined);
      
      res.json(result);
    } catch (error) {
      console.error("Pokemon pricing error:", error);
      res.status(500).json({ 
        error: "Failed to fetch pricing",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Update card with market price from Pokemon TCG API
  app.post("/api/cards/:id/fetch-price", async (req, res) => {
    try {
      const card = await storage.getCard(req.params.id);
      if (!card) {
        return res.status(404).json({ error: "Card not found" });
      }

      // Only works for Pokemon cards
      if (card.sport?.toLowerCase() !== "pokemon" && 
          card.category?.toLowerCase() !== "pokemon" &&
          !card.name?.toLowerCase().includes("pokemon")) {
        return res.status(400).json({ 
          error: "This endpoint currently only supports Pokemon cards",
          suggestion: "Use the Pokemon TCG API pricing for Pokemon cards only"
        });
      }

      const priceResult = await updateCardWithMarketPrice(
        card.name || "",
        card.setNumber || card.cardNumber || undefined,
        card.rarity || undefined
      );

      if (priceResult.marketPrice !== null) {
        const updatedCard = await storage.updateCard(req.params.id, {
          marketPrice: priceResult.marketPrice,
          marketPriceSource: priceResult.marketPriceSource,
          marketPriceUpdatedAt: priceResult.marketPriceUpdatedAt,
        });
        
        res.json({
          success: true,
          card: updatedCard,
          pricing: priceResult,
        });
      } else {
        res.json({
          success: false,
          error: priceResult.error || "Price Not Found",
          card,
        });
      }
    } catch (error) {
      console.error("Fetch price error:", error);
      res.status(500).json({ 
        error: "Failed to fetch price",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.post("/api/cards/bulk-import", upload.single("csv"), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No CSV file provided" });
      }

      // Get userId if authenticated
      const userId = req.user?.claims?.sub || null;

      const csvContent = req.file.buffer.toString("utf-8");
      
      const records = parse(csvContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });

      const results = {
        success: 0,
        failed: 0,
        errors: [] as Array<{ row: number; error: string }>,
      };

      for (let i = 0; i < records.length; i++) {
        const row = records[i] as Record<string, string>;
        const rowNumber = i + 2;

        try {
          if (!row.name || row.name.trim() === '') {
            throw new Error("Card name is required");
          }

          const cardData = {
            userId,
            name: row.name.trim(),
            sport: row.sport && row.sport.trim() !== '' ? row.sport.trim() : null,
            year: row.year && row.year.trim() !== '' ? row.year.trim() : null,
            player: row.player && row.player.trim() !== '' ? row.player.trim() : null,
            team: row.team && row.team.trim() !== '' ? row.team.trim() : null,
            brand: row.brand && row.brand.trim() !== '' ? row.brand.trim() : null,
            manufacturer: row.manufacturer && row.manufacturer.trim() !== '' ? row.manufacturer.trim() : null,
            category: row.category && row.category.trim() !== '' ? row.category.trim() : null,
            subcategory: row.subcategory && row.subcategory.trim() !== '' ? row.subcategory.trim() : null,
            rarity: row.rarity && row.rarity.trim() !== '' ? row.rarity.trim() : null,
            set: row.set && row.set.trim() !== '' ? row.set.trim() : null,
            setNumber: row.setNumber && row.setNumber.trim() !== '' ? row.setNumber.trim() : null,
            cardNumber: row.cardNumber && row.cardNumber.trim() !== '' ? row.cardNumber.trim() : null,
            parallel: row.parallel && row.parallel.trim() !== '' ? row.parallel.trim() : null,
            variant: row.variant && row.variant.trim() !== '' ? row.variant.trim() : null,
            serialNumber: row.serialNumber && row.serialNumber.trim() !== '' ? row.serialNumber.trim() : null,
            special: row.special && row.special.trim() !== '' ? row.special.split(';').filter(s => s.trim() !== '') : null,
            condition: row.condition && row.condition.trim() !== '' ? row.condition.trim() : null,
            grade: row.grade && row.grade.trim() !== '' ? row.grade.trim() : null,
            estimatedValue: row.estimatedValue && row.estimatedValue.trim() !== '' ? parseFloat(row.estimatedValue) : null,
            marketPrice: row.marketPrice && row.marketPrice.trim() !== '' ? parseFloat(row.marketPrice) : null,
            marketPriceSource: row.marketPriceSource && row.marketPriceSource.trim() !== '' ? row.marketPriceSource.trim() : null,
            marketPriceUpdatedAt: row.marketPrice && row.marketPrice.trim() !== '' ? new Date() : null,
            frontImageUrl: row.frontImageUrl && row.frontImageUrl.trim() !== '' ? row.frontImageUrl.trim() : null,
            backImageUrl: row.backImageUrl && row.backImageUrl.trim() !== '' ? row.backImageUrl.trim() : null,
          };

          const validatedCard = insertCardSchema.parse(cardData);
          await storage.createCard(validatedCard);
          results.success++;
        } catch (error) {
          results.failed++;
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          results.errors.push({
            row: rowNumber,
            error: errorMessage,
          });
        }
      }

      res.json(results);
    } catch (error) {
      console.error("Bulk import error:", error);
      res.status(500).json({
        error: "Failed to process CSV",
        details: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  app.post("/api/scan/bulk", upload.any(), async (req, res) => {
    try {
      const allFiles = req.files as Express.Multer.File[];
      const frontImages = allFiles.filter(f => f.fieldname === 'images');
      const backImages = allFiles.filter(f => f.fieldname.startsWith('back_'));
      const mode = req.body.mode || 'single';
      const cropsJson = req.body.crops;
      const hasBackImages = req.body.hasBackImages === 'true';
      
      if (!frontImages || frontImages.length === 0) {
        return res.status(400).json({ error: "No images provided" });
      }

      const backImageMap: { [frontId: string]: Buffer } = {};
      for (const backFile of backImages) {
        const frontId = backFile.fieldname.replace('back_', '');
        backImageMap[frontId] = backFile.buffer;
      }

      const job = await storage.createBulkScanJob();
      let totalCardCount = 0;
      
      if (mode === 'manual' && cropsJson) {
        console.log(`Processing ${frontImages.length} images in manual crop mode`);
        
        let crops: { fileName: string; crops: { id: string; x: number; y: number; width: number; height: number }[] }[];
        try {
          crops = JSON.parse(cropsJson);
        } catch (e) {
          return res.status(400).json({ error: "Invalid crop data" });
        }
        
        for (const file of frontImages) {
          const fileCrops = crops.find(c => c.fileName === file.originalname);
          if (!fileCrops || fileCrops.crops.length === 0) continue;
          
          try {
            const { croppedImages, count } = await cropManualRegions(
              file.buffer,
              file.mimetype,
              fileCrops.crops
            );
            
            console.log(`Manually cropped ${count} cards from ${file.originalname}`);
            totalCardCount += count;
            
            for (let i = 0; i < croppedImages.length; i++) {
              const croppedBuffer = croppedImages[i];
              const base64 = croppedBuffer.toString("base64");
              const dataUrl = `data:image/jpeg;base64,${base64}`;
              
              const backId = fileCrops.crops[i]?.id;
              let backDataUrl: string | undefined;
              if (backId && backImageMap[backId]) {
                const backBase64 = backImageMap[backId].toString("base64");
                backDataUrl = `data:image/jpeg;base64,${backBase64}`;
              }
              
              await storage.createScanTask(job.id, dataUrl, backDataUrl);
            }
          } catch (cropError) {
            console.error(`Failed to crop cards in ${file.originalname}:`, cropError);
          }
        }
        
        if (totalCardCount === 0) {
          return res.status(400).json({
            error: "No cards cropped",
            details: "Could not process manual crop regions. Please try again."
          });
        }
      } else if (mode === 'multi') {
        console.log(`Processing ${frontImages.length} images in multi-card detection mode`);
        
        for (const file of frontImages) {
          try {
            const { croppedImages, detectedCount } = await detectAndCropCards(
              file.buffer,
              file.mimetype
            );
            
            console.log(`Detected ${detectedCount} cards in image ${file.originalname}`);
            totalCardCount += detectedCount;
            
            for (const croppedBuffer of croppedImages) {
              const base64 = croppedBuffer.toString("base64");
              const dataUrl = `data:image/jpeg;base64,${base64}`;
              await storage.createScanTask(job.id, dataUrl);
            }
          } catch (detectionError) {
            console.error(`Failed to detect cards in ${file.originalname}:`, detectionError);
            const errorMessage = detectionError instanceof Error 
              ? detectionError.message 
              : "Unknown detection error";
            
            await storage.updateBulkScanJob(job.id, {
              errors: [...(await storage.getBulkScanJob(job.id))!.errors, {
                taskId: file.originalname,
                error: errorMessage
              }]
            });
          }
        }
        
        if (totalCardCount === 0) {
          return res.status(400).json({
            error: "No cards detected",
            details: "Could not detect any cards in the uploaded images. Please ensure cards are clearly visible and well-lit."
          });
        }
      } else {
        totalCardCount = frontImages.length;
        
        for (let i = 0; i < frontImages.length; i++) {
          const file = frontImages[i];
          const base64 = file.buffer.toString("base64");
          const dataUrl = `data:${file.mimetype};base64,${base64}`;
          
          const cardId = `card-${i}`;
          let backDataUrl: string | undefined;
          if (backImageMap[cardId]) {
            const backBase64 = backImageMap[cardId].toString("base64");
            backDataUrl = `data:image/jpeg;base64,${backBase64}`;
          }
          
          await storage.createScanTask(job.id, dataUrl, backDataUrl);
        }
      }

      await storage.updateBulkScanJob(job.id, { totalCards: totalCardCount });

      processBulkScanJob(job.id).catch((error: unknown) => {
        console.error(`Background processing failed for job ${job.id}:`, error);
      });

      res.json({ 
        jobId: job.id, 
        totalCards: totalCardCount,
        mode: mode,
        imagesProcessed: frontImages.length
      });
    } catch (error) {
      console.error("Bulk scan error:", error);
      res.status(500).json({ 
        error: "Failed to create bulk scan job",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.get("/api/scan/bulk/:jobId", async (req, res) => {
    try {
      const { jobId } = req.params;
      const job = await storage.getBulkScanJob(jobId);
      
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      const tasks = await storage.getScanTasksByJob(jobId);
      
      res.json({
        job,
        tasks: tasks.map(task => ({
          id: task.id,
          status: task.status,
          cardData: task.cardData,
          error: task.error,
          attempts: task.attempts
        }))
      });
    } catch (error) {
      console.error("Get job error:", error);
      res.status(500).json({ error: "Failed to get job status" });
    }
  });

  app.post("/api/scan/bulk/:jobId/confirm", async (req: any, res) => {
    try {
      const { jobId } = req.params;
      const job = await storage.getBulkScanJob(jobId);
      
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      if (job.status === 'processing' || job.status === 'queued') {
        return res.status(400).json({ 
          error: "Job still processing",
          details: `Job status is ${job.status}. Wait for all cards to finish processing.`
        });
      }

      const tasks = await storage.getScanTasksByJob(jobId);
      const completedTasks = tasks.filter(t => t.status === 'completed' && t.cardData);

      if (completedTasks.length === 0) {
        return res.status(400).json({
          error: "No cards to import",
          details: "All scans failed. Please try uploading different images."
        });
      }

      // Get userId if authenticated
      const userId = req.user?.claims?.sub || null;
      const cards = [];
      
      for (const task of completedTasks) {
        if (task.cardData) {
          try {
            const cardDataWithUser = { ...task.cardData, userId };
            const validatedCard = insertCardSchema.parse(cardDataWithUser);
            const card = await storage.createCard(validatedCard);
            cards.push(card);
          } catch (validationError) {
            console.error(`Skipping invalid card data for task ${task.id}:`, validationError);
          }
        }
      }

      res.json({ 
        imported: cards.length, 
        cards,
        totalScanned: tasks.length,
        failed: job.failedCards || 0
      });
    } catch (error) {
      console.error("Confirm bulk scan error:", error);
      res.status(500).json({ error: "Failed to import cards" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
