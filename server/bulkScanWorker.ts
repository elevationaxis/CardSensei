import { storage } from "./storage";
import { analyzeCardImageSingle, analyzeCardImage } from "./gemini";
import { insertCardSchema } from "@shared/schema";
import type { CardScanTask } from "./storage";

const CONCURRENT_SCANS = 5;
const MAX_RETRIES = 2;

export async function processBulkScanJob(jobId: string): Promise<void> {
  const job = await storage.getBulkScanJob(jobId);
  if (!job) {
    console.error(`Job ${jobId} not found`);
    return;
  }

  await storage.updateBulkScanJob(jobId, { status: 'processing' });

  let hasQueuedTasks = true;
  let iterationCount = 0;
  const maxIterations = 10;

  while (hasQueuedTasks && iterationCount < maxIterations) {
    const tasks = await storage.getScanTasksByJob(jobId);
    const queuedTasks = tasks.filter(t => t.status === 'queued');

    if (queuedTasks.length === 0) {
      hasQueuedTasks = false;
      break;
    }

    console.log(`Processing ${queuedTasks.length} queued cards (iteration ${iterationCount + 1})`);

    for (let i = 0; i < queuedTasks.length; i += CONCURRENT_SCANS) {
      const batch = queuedTasks.slice(i, i + CONCURRENT_SCANS);
      await Promise.all(batch.map(task => processTask(task)));
      
      const currentTasks = await storage.getScanTasksByJob(jobId);
      const currentCompleted = currentTasks.filter(t => t.status === 'completed').length;
      const currentFailed = currentTasks.filter(t => t.status === 'failed').length;
      
      await storage.updateBulkScanJob(jobId, {
        completedCards: currentCompleted,
        failedCards: currentFailed
      });
    }

    iterationCount++;
  }

  const finalTasks = await storage.getScanTasksByJob(jobId);
  const completed = finalTasks.filter(t => t.status === 'completed').length;
  const failed = finalTasks.filter(t => t.status === 'failed').length;
  const queued = finalTasks.filter(t => t.status === 'queued').length;

  if (queued > 0) {
    console.warn(`Job ${jobId}: ${queued} tasks still queued after max iterations, marking as failed`);
    for (const task of finalTasks.filter(t => t.status === 'queued')) {
      await storage.updateScanTask(task.id, {
        status: 'failed',
        error: 'Task exceeded max retry iterations'
      });
    }
  }

  const updatedTasks = await storage.getScanTasksByJob(jobId);
  const finalCompleted = updatedTasks.filter(t => t.status === 'completed').length;
  const finalFailed = updatedTasks.filter(t => t.status === 'failed').length;

  const allSucceeded = finalCompleted === updatedTasks.length;
  const jobStatus = allSucceeded ? 'completed' : 'failed';

  await storage.updateBulkScanJob(jobId, {
    status: jobStatus,
    completedCards: finalCompleted,
    failedCards: finalFailed,
    errors: updatedTasks
      .filter(t => t.status === 'failed' && t.error)
      .map(t => ({ taskId: t.id, error: t.error || 'Unknown error' }))
  });

  console.log(`Job ${jobId} finished with status ${jobStatus}: ${finalCompleted} successful, ${finalFailed} failed`);
}

async function processTask(task: CardScanTask): Promise<void> {
  try {
    const currentTask = await storage.getScanTask(task.id);
    if (!currentTask) {
      console.error(`Task ${task.id} not found`);
      return;
    }

    const newAttempts = currentTask.attempts + 1;
    console.log(`Processing task ${task.id} (attempt ${newAttempts}/${MAX_RETRIES + 1})`);

    await storage.updateScanTask(task.id, { 
      status: 'processing',
      attempts: newAttempts
    });

    const [mimeType, base64Data] = task.imagePath.split(';base64,');
    const cleanMimeType = mimeType.replace('data:', '');

    let analysis;
    let backImageUrl = null;

    if (task.backImagePath) {
      const [backMimeType, backBase64Data] = task.backImagePath.split(';base64,');
      const cleanBackMimeType = backMimeType.replace('data:', '');
      
      console.log(`Task ${task.id}: Using front + back images for better accuracy`);
      analysis = await analyzeCardImage(base64Data, cleanMimeType, backBase64Data, cleanBackMimeType);
      backImageUrl = task.backImagePath;
    } else {
      analysis = await analyzeCardImageSingle(base64Data, cleanMimeType);
    }

    const cardData = {
      ...analysis,
      frontImageUrl: task.imagePath,
      backImageUrl
    };

    const validatedCard = insertCardSchema.parse(cardData);

    await storage.updateScanTask(task.id, {
      status: 'completed',
      cardData: validatedCard,
      error: null
    });

    console.log(`Task ${task.id} completed successfully: ${validatedCard.name}`);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error(`Task ${task.id} failed (attempt ${task.attempts + 1}):`, errorMessage);

    const currentTask = await storage.getScanTask(task.id);
    if (!currentTask) return;

    const shouldRetry = currentTask.attempts < MAX_RETRIES && !errorMessage.includes("Invalid");

    await storage.updateScanTask(task.id, {
      status: shouldRetry ? 'queued' : 'failed',
      error: errorMessage
    });

    if (shouldRetry) {
      console.log(`Will retry task ${task.id} (${currentTask.attempts}/${MAX_RETRIES} attempts used)`);
    } else {
      console.log(`Task ${task.id} permanently failed after ${currentTask.attempts} attempts`);
    }
  }
}
