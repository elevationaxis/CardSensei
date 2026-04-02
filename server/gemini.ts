import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY!,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL!,
  },
});

interface CardAnalysis {
  name: string;
  sport: string | null;
  year: string | null;
  player: string | null;
  team: string | null;
  brand: string | null;
  manufacturer: string | null;
  category: string | null;
  subcategory: string | null;
  rarity: string | null;
  set: string | null;
  setNumber: string | null;
  cardNumber: string | null;
  parallel: string | null;
  variant: string | null;
  serialNumber: string | null;
  special: string[] | null;
  condition: string | null;
  grade: string | null;
  estimatedValue: number | null;
}

export async function analyzeCardImageSingle(
  imageBase64: string,
  mimeType: string
): Promise<CardAnalysis> {
  const prompt = `You are an expert trading card analyzer. Analyze this trading card image and extract ALL visible information with professional accuracy.

Extract every detail you can see including:
- Card name and player/character
- Sport or game type (Baseball, Pokemon, Magic, etc.)
- Year (look for copyright dates, set years)
- Team (if applicable)
- Brand and manufacturer
- Set name and card numbers
- Rarity and special features
- Condition assessment
- Estimated market value in USD

Return ONLY a valid JSON object with these fields (use null for unknown values):
{
  "name": "Full card name",
  "sport": "Sport/Game type or null",
  "year": "Year as string or null",
  "player": "Player name or null",
  "team": "Team name or null",
  "brand": "Brand name or null",
  "manufacturer": "Manufacturing company or null",
  "category": "Card category or null",
  "subcategory": "Card subcategory or null",
  "rarity": "Rarity level or null",
  "set": "Full set name or null",
  "setNumber": "Set position or null",
  "cardNumber": "Primary card number or null",
  "parallel": "Parallel type or null",
  "variant": "Variant info or null",
  "serialNumber": "Serial number if hand-numbered or null",
  "special": ["Array", "of", "special", "features"] or null,
  "condition": "Visual condition or null",
  "grade": "Professional grade or null",
  "estimatedValue": Numeric USD value or null
}`;

  const analysisPromise = ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [{
      role: "user",
      parts: [
        { text: prompt },
        { 
          inlineData: { 
            mimeType: mimeType, 
            data: imageBase64 
          } 
        }
      ]
    }]
  });

  let timeoutHandle: NodeJS.Timeout | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutHandle = setTimeout(() => reject(new Error('AI analysis timed out after 45 seconds')), 45000);
  });

  try {
    const response = await Promise.race([analysisPromise, timeoutPromise]);
    if (timeoutHandle) clearTimeout(timeoutHandle);
    return parseAndValidateResponse(response);
  } catch (error) {
    if (timeoutHandle) clearTimeout(timeoutHandle);
    throw error;
  }
}

function parseAndValidateResponse(response: any): CardAnalysis {

const text = response.text || "{}";
  
  let result: CardAnalysis;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const jsonText = jsonMatch ? jsonMatch[0] : text;
    result = JSON.parse(jsonText) as CardAnalysis;
  } catch (parseError) {
    console.error("Failed to parse Gemini response:", text);
    throw new Error("AI failed to analyze the card image properly. Please ensure the image is clear and try again.");
  }
  
  return {
    name: result.name || "Unknown Card",
    sport: result.sport ?? null,
    year: result.year ?? null,
    player: result.player ?? null,
    team: result.team ?? null,
    brand: result.brand ?? null,
    manufacturer: result.manufacturer ?? null,
    category: result.category ?? null,
    subcategory: result.subcategory ?? null,
    rarity: result.rarity ?? null,
    set: result.set ?? null,
    setNumber: result.setNumber ?? null,
    cardNumber: result.cardNumber ?? null,
    parallel: result.parallel ?? null,
    variant: result.variant ?? null,
    serialNumber: result.serialNumber ?? null,
    special: result.special ?? null,
    condition: result.condition ?? null,
    grade: result.grade ?? null,
    estimatedValue: result.estimatedValue ?? null
  };
}

export async function analyzeCardImage(
  frontImageBase64: string, 
  frontMimeType: string,
  backImageBase64: string,
  backMimeType: string
): Promise<CardAnalysis> {
  const prompt = `You are an expert trading card analyzer. I'm providing you with TWO images:
1. The FRONT of the card
2. The BACK of the card

Analyze BOTH images meticulously to extract ALL visible information with professional accuracy.

COMPREHENSIVE EXTRACTION GUIDELINES:

MANUFACTURER & BRAND:
- Brand/Manufacturer is usually on the BACK (Topps, Panini, Upper Deck, Bowman, Donruss, Fleer, Score, Leaf, Select, Prizm, Pokemon Company, Wizards of the Coast, etc.)
- Check both images carefully - DO NOT guess

CATEGORIZATION:
- Category: Main card type (Base, Insert, Rookie Card, Autograph, Memorabilia/Patch, Parallel, Refractor, Chrome, etc.)
- Subcategory: Specific variant within category (Rookie Debut, Rookie Patch Autograph, Game-Used Jersey, etc.)
- Rarity: Stated rarity level (Common, Uncommon, Rare, Super Rare, Ultra Rare, Secret Rare, Legendary, Mythic, etc.)

SET INFORMATION:
- Set: Full set name (e.g., "2023 Panini Prizm", "Base Set", "Fossil", "Championship Series")
- Set Number: Card's position in the set (e.g., "#125/300", "#RC-5")
- Card Number: The primary card number on the card

SPECIAL FEATURES & VARIANTS:
- Parallel: Parallel type (Silver Prizm, Gold Refractor, Rainbow Foil, Holo, Reverse Holo, Black Gold, Purple Wave, etc.)
- Variant: Other variant info (1st Edition, Shadowless, Error Card, Short Print/SP, etc.)
- Serial Number: Hand-numbered cards (e.g., "15/99", "1/1")
- Special: Array of special features ["Autographed", "Game-Used Patch", "Dual Relic", "First Bowman", "Rookie Card", "Limited Edition", "Foil Stamped", etc.]

CONDITION & VALUE:
- Condition: Visual condition assessment (Near Mint, Mint, Excellent, Good, Poor, etc.)
- Grade: Professional grade if visible (PSA 10, BGS 9.5, SGC 9, CGC 9.5, etc.)
- Estimated Value: Current market value in USD

Return ONLY a valid JSON object with ALL these fields (use null for unknown values, [] for empty arrays):

{
  "name": "Full card name/title",
  "sport": "Sport/Game type or null",
  "year": "Year as string or null",
  "player": "Player/Character name or null",
  "team": "Team name or null",
  "brand": "Brand name visible on card or null",
  "manufacturer": "Manufacturing company or null",
  "category": "Main card category or null",
  "subcategory": "Card subcategory or null",
  "rarity": "Rarity level or null",
  "set": "Full set name or null",
  "setNumber": "Set position or null",
  "cardNumber": "Primary card number or null",
  "parallel": "Parallel type or null",
  "variant": "Variant info or null",
  "serialNumber": "Serial number if hand-numbered or null",
  "special": ["Array", "of", "special", "features"] or null,
  "condition": "Visual condition or null",
  "grade": "Professional grade or null",
  "estimatedValue": Numeric USD value or null
}

Return ONLY the JSON, no other text.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [{
      role: "user",
      parts: [
        { text: prompt },
        { 
          inlineData: { 
            mimeType: frontMimeType, 
            data: frontImageBase64 
          } 
        },
        { text: "^ This is the FRONT of the card" },
        { 
          inlineData: { 
            mimeType: backMimeType, 
            data: backImageBase64 
          } 
        },
        { text: "^ This is the BACK of the card (check here for the manufacturer/brand name)" }
      ]
    }]
  });

  const text = response.text || "{}";
  
  let result: CardAnalysis;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const jsonText = jsonMatch ? jsonMatch[0] : text;
    result = JSON.parse(jsonText) as CardAnalysis;
  } catch (parseError) {
    console.error("Failed to parse Gemini response:", text);
    throw new Error("AI failed to analyze the card images properly. Please ensure both images are clear and try again.");
  }
  
  return {
    name: result.name || "Unknown Card",
    sport: result.sport ?? null,
    year: result.year ?? null,
    player: result.player ?? null,
    team: result.team ?? null,
    brand: result.brand ?? null,
    manufacturer: result.manufacturer ?? null,
    category: result.category ?? null,
    subcategory: result.subcategory ?? null,
    rarity: result.rarity ?? null,
    set: result.set ?? null,
    setNumber: result.setNumber ?? null,
    cardNumber: result.cardNumber ?? null,
    parallel: result.parallel ?? null,
    variant: result.variant ?? null,
    serialNumber: result.serialNumber ?? null,
    special: result.special ?? null,
    condition: result.condition ?? null,
    grade: result.grade ?? null,
    estimatedValue: result.estimatedValue ?? null
  };
}
