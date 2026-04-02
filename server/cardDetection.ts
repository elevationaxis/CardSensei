import { GoogleGenAI } from "@google/genai";
import sharp from "sharp";
// @ts-ignore - heic-convert doesn't have type definitions
import heicConvert from "heic-convert";

const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY!,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL!,
  },
});

interface CardBoundary {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
}

interface DetectionResult {
  cards: CardBoundary[];
  imageWidth: number;
  imageHeight: number;
}

export async function detectCards(
  imageBuffer: Buffer,
  mimeType: string
): Promise<DetectionResult> {
  let processedBuffer = imageBuffer;
  let processedMimeType = mimeType;
  
  if (mimeType === 'image/heic' || mimeType === 'image/heif') {
    console.log('Converting HEIC/HEIF image to JPEG...');
    try {
      const jpegBuffer = await heicConvert({
        buffer: imageBuffer,
        format: 'JPEG',
        quality: 0.9
      });
      processedBuffer = Buffer.from(jpegBuffer);
      processedMimeType = 'image/jpeg';
      console.log('HEIC conversion successful');
    } catch (heicError) {
      console.error('HEIC conversion failed:', heicError);
      throw new Error('Could not process this iPhone photo. Please try converting it to JPEG first, or take a new photo with your camera app set to "Most Compatible" format.');
    }
  }
  
  const metadata = await sharp(processedBuffer).metadata();
  const imageWidth = metadata.width || 0;
  const imageHeight = metadata.height || 0;

  if (imageWidth > 2000 || imageHeight > 2000) {
    console.log(`Resizing large image from ${imageWidth}x${imageHeight} for faster detection`);
    processedBuffer = await sharp(processedBuffer)
      .resize(2000, 2000, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer();
    processedMimeType = 'image/jpeg';
  }

  const base64Image = processedBuffer.toString('base64');

  const prompt = `You are an expert at detecting trading cards in photographs. Analyze this image and identify ALL trading cards visible.

For each card you detect, provide its position and dimensions as percentages of the total image size.

IMPORTANT: Cards are typically rectangular objects in protective sleeves or top-loaders. Look for:
- Rectangular shapes with distinct borders
- Cards laid flat on a surface
- Cards in protective cases/sleeves
- Multiple cards arranged in a grid or scattered pattern

Return ONLY a valid JSON object with this exact structure:
{
  "cards": [
    {
      "x": 10.5,
      "y": 15.2,
      "width": 25.0,
      "height": 35.0,
      "confidence": 0.95
    }
  ]
}

Where:
- x, y are the top-left corner position as percentage (0-100)
- width, height are dimensions as percentage (0-100)
- confidence is how sure you are this is a card (0-1)

Analyze the entire image carefully and detect ALL visible cards.`;

  const analysisPromise = ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [{
      role: "user",
      parts: [
        { text: prompt },
        { 
          inlineData: { 
            mimeType: mimeType, 
            data: base64Image 
          } 
        }
      ]
    }]
  });

  let timeoutHandle: NodeJS.Timeout | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutHandle = setTimeout(() => {
      reject(new Error('Card detection took too long. The image might be too complex or the AI service is slow. Try with fewer cards or a simpler background.'));
    }, 45000);
  });

  try {
    const response = await Promise.race([analysisPromise, timeoutPromise]);
    if (timeoutHandle) clearTimeout(timeoutHandle);

    let text = (response as any).text || "{}";
    
    text = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    
    let result: { cards: CardBoundary[] };
    
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      const jsonText = jsonMatch ? jsonMatch[0] : text;
      result = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Failed to parse card detection response. Raw response:", text.substring(0, 500));
      throw new Error("The AI had trouble analyzing your photo. Please try a clearer image with better lighting.");
    }

    if (!result.cards || !Array.isArray(result.cards)) {
      console.error("No cards array in Gemini response:", result);
      throw new Error("No cards were found in this photo. Make sure cards are clearly visible and try again.");
    }

    const validCards = result.cards
      .filter(card => {
        if (typeof card.x !== 'number' || typeof card.y !== 'number' ||
            typeof card.width !== 'number' || typeof card.height !== 'number' ||
            typeof card.confidence !== 'number') {
          console.warn("Skipping card with invalid fields:", card);
          return false;
        }
        
        card.x = Math.max(0, Math.min(100, card.x));
        card.y = Math.max(0, Math.min(100, card.y));
        card.width = Math.max(0, Math.min(100, card.width));
        card.height = Math.max(0, Math.min(100, card.height));
        card.confidence = Math.max(0, Math.min(1, card.confidence));
        
        return true;
      });

    const filteredCards = validCards.filter(card => card.confidence > 0.5);
    
    console.log(`Card detection: Found ${validCards.length} valid cards, ${filteredCards.length} above 0.5 confidence`);
    if (filteredCards.length > 0) {
      console.log(`Confidence levels: ${filteredCards.map(c => c.confidence.toFixed(2)).join(', ')}`);
    }
    if (validCards.length > filteredCards.length) {
      const rejected = validCards.filter(c => c.confidence <= 0.5);
      console.log(`Rejected ${rejected.length} low-confidence detections: ${rejected.map(c => c.confidence.toFixed(2)).join(', ')}`);
    }

    return {
      cards: filteredCards,
      imageWidth,
      imageHeight
    };
  } catch (error) {
    if (timeoutHandle) clearTimeout(timeoutHandle);
    throw error;
  }
}

export async function cropCard(
  imageBuffer: Buffer,
  boundary: CardBoundary,
  imageWidth: number,
  imageHeight: number
): Promise<Buffer> {
  const left = Math.round((boundary.x / 100) * imageWidth);
  const top = Math.round((boundary.y / 100) * imageHeight);
  const width = Math.round((boundary.width / 100) * imageWidth);
  const height = Math.round((boundary.height / 100) * imageHeight);

  const croppedBuffer = await sharp(imageBuffer)
    .extract({ left, top, width, height })
    .jpeg({ quality: 90 })
    .toBuffer();

  return croppedBuffer;
}

export async function detectAndCropCards(
  imageBuffer: Buffer,
  mimeType: string
): Promise<{ croppedImages: Buffer[]; detectedCount: number }> {
  const detection = await detectCards(imageBuffer, mimeType);
  
  if (detection.cards.length === 0) {
    throw new Error("No cards detected in the image. Please ensure cards are clearly visible.");
  }

  console.log(`Detected ${detection.cards.length} cards in image`);

  const croppedImages: Buffer[] = [];
  
  for (let i = 0; i < detection.cards.length; i++) {
    const card = detection.cards[i];
    console.log(`Cropping card ${i + 1}/${detection.cards.length} - confidence: ${card.confidence}`);
    
    const cropped = await cropCard(
      imageBuffer,
      card,
      detection.imageWidth,
      detection.imageHeight
    );
    
    croppedImages.push(cropped);
  }

  return {
    croppedImages,
    detectedCount: detection.cards.length
  };
}

interface ManualCropRegion {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export async function cropManualRegions(
  imageBuffer: Buffer,
  mimeType: string,
  regions: ManualCropRegion[]
): Promise<{ croppedImages: Buffer[]; count: number }> {
  let processedBuffer = imageBuffer;
  
  if (mimeType === 'image/heic' || mimeType === 'image/heif') {
    console.log('Converting HEIC/HEIF image to JPEG for manual crop...');
    try {
      const jpegBuffer = await heicConvert({
        buffer: imageBuffer,
        format: 'JPEG',
        quality: 0.9
      });
      processedBuffer = Buffer.from(jpegBuffer);
    } catch (heicError) {
      console.error('HEIC conversion failed:', heicError);
      throw new Error('Could not process this iPhone photo. Please try converting it to JPEG first.');
    }
  }

  const metadata = await sharp(processedBuffer).metadata();
  const imageWidth = metadata.width || 0;
  const imageHeight = metadata.height || 0;

  console.log(`Processing ${regions.length} manual crop regions from ${imageWidth}x${imageHeight} image`);

  const croppedImages: Buffer[] = [];
  
  for (let i = 0; i < regions.length; i++) {
    const region = regions[i];
    console.log(`Cropping manual region ${i + 1}/${regions.length}`);
    
    const boundary: CardBoundary = {
      x: region.x,
      y: region.y,
      width: region.width,
      height: region.height,
      confidence: 1.0
    };
    
    const cropped = await cropCard(processedBuffer, boundary, imageWidth, imageHeight);
    croppedImages.push(cropped);
  }

  return {
    croppedImages,
    count: regions.length
  };
}
