interface TCGPlayerPrices {
  low?: number;
  mid?: number;
  high?: number;
  market?: number;
  directLow?: number;
}

interface PriceData {
  normal?: TCGPlayerPrices;
  holofoil?: TCGPlayerPrices;
  reverseHolofoil?: TCGPlayerPrices;
  "1stEditionHolofoil"?: TCGPlayerPrices;
  "1stEditionNormal"?: TCGPlayerPrices;
}

interface PokemonCard {
  id: string;
  name: string;
  number: string;
  set: {
    id: string;
    name: string;
    series: string;
  };
  rarity?: string;
  tcgplayer?: {
    url: string;
    updatedAt: string;
    prices?: PriceData;
  };
}

interface PokemonAPIResponse {
  data: PokemonCard[];
  totalCount: number;
}

export interface PricingResult {
  found: boolean;
  cardName?: string;
  setName?: string;
  cardNumber?: string;
  variant: "normal" | "holofoil" | "reverseHolofoil" | "1stEditionHolofoil" | "1stEditionNormal" | "unknown";
  marketPrice: number | null;
  priceSource: string;
  updatedAt: Date | null;
  allPrices?: PriceData;
  error?: string;
}

function determineVariant(
  prices: PriceData | undefined,
  rarity?: string,
  cardName?: string
): { variant: PricingResult["variant"]; price: number | null } {
  if (!prices) {
    return { variant: "unknown", price: null };
  }

  const rarityLower = (rarity || "").toLowerCase();
  const nameLower = (cardName || "").toLowerCase();

  if (prices["1stEditionHolofoil"]?.market) {
    if (nameLower.includes("1st edition") || nameLower.includes("first edition")) {
      return { variant: "1stEditionHolofoil", price: prices["1stEditionHolofoil"].market };
    }
  }

  if (prices["1stEditionNormal"]?.market) {
    if (nameLower.includes("1st edition") || nameLower.includes("first edition")) {
      return { variant: "1stEditionNormal", price: prices["1stEditionNormal"].market };
    }
  }

  if (prices.holofoil?.market) {
    if (
      rarityLower.includes("holo") ||
      rarityLower.includes("rare") ||
      rarityLower.includes("ultra") ||
      rarityLower.includes("secret") ||
      nameLower.includes("holo")
    ) {
      return { variant: "holofoil", price: prices.holofoil.market };
    }
  }

  if (prices.reverseHolofoil?.market) {
    if (nameLower.includes("reverse") || rarityLower.includes("reverse")) {
      return { variant: "reverseHolofoil", price: prices.reverseHolofoil.market };
    }
  }

  if (prices.normal?.market) {
    return { variant: "normal", price: prices.normal.market };
  }

  if (prices.holofoil?.market) {
    return { variant: "holofoil", price: prices.holofoil.market };
  }

  if (prices.reverseHolofoil?.market) {
    return { variant: "reverseHolofoil", price: prices.reverseHolofoil.market };
  }

  return { variant: "unknown", price: null };
}

function parseCardQuery(query: string): { name: string; number?: string } {
  const match = query.match(/^(.+?)\s+(\d+\/\d+|\d+)$/);
  if (match) {
    return { name: match[1].trim(), number: match[2] };
  }
  return { name: query.trim() };
}

export async function fetchPokemonCardPrice(
  cardQuery: string,
  detectedRarity?: string
): Promise<PricingResult> {
  try {
    const { name, number } = parseCardQuery(cardQuery);

    let searchQuery = `name:"${name}"`;
    if (number) {
      const cardNum = number.split("/")[0];
      searchQuery += ` number:${cardNum}`;
    }

    const url = `https://api.pokemontcg.io/v2/cards?q=${encodeURIComponent(searchQuery)}&pageSize=10`;

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      return {
        found: false,
        variant: "unknown",
        marketPrice: null,
        priceSource: "pokemontcg.io",
        updatedAt: null,
        error: `API error: ${response.status} ${response.statusText}`,
      };
    }

    const data: PokemonAPIResponse = await response.json();

    if (!data.data || data.data.length === 0) {
      return {
        found: false,
        variant: "unknown",
        marketPrice: null,
        priceSource: "pokemontcg.io",
        updatedAt: null,
        error: "Price Not Found - No matching cards in database",
      };
    }

    let bestMatch = data.data[0];

    if (number) {
      const cardNum = number.split("/")[0];
      const exactMatch = data.data.find((card) => card.number === cardNum);
      if (exactMatch) {
        bestMatch = exactMatch;
      }
    }

    if (!bestMatch.tcgplayer?.prices) {
      return {
        found: true,
        cardName: bestMatch.name,
        setName: bestMatch.set.name,
        cardNumber: bestMatch.number,
        variant: "unknown",
        marketPrice: null,
        priceSource: "pokemontcg.io",
        updatedAt: null,
        error: "Price Not Found - Card exists but no TCGPlayer pricing available",
      };
    }

    const { variant, price } = determineVariant(
      bestMatch.tcgplayer.prices,
      detectedRarity || bestMatch.rarity,
      cardQuery
    );

    return {
      found: true,
      cardName: bestMatch.name,
      setName: bestMatch.set.name,
      cardNumber: bestMatch.number,
      variant,
      marketPrice: price,
      priceSource: "TCGPlayer via pokemontcg.io",
      updatedAt: bestMatch.tcgplayer.updatedAt
        ? new Date(bestMatch.tcgplayer.updatedAt)
        : new Date(),
      allPrices: bestMatch.tcgplayer.prices,
    };
  } catch (error) {
    return {
      found: false,
      variant: "unknown",
      marketPrice: null,
      priceSource: "pokemontcg.io",
      updatedAt: null,
      error: `Fetch error: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

export async function updateCardWithMarketPrice(
  cardName: string,
  setNumber?: string,
  rarity?: string
): Promise<{
  marketPrice: number | null;
  marketPriceSource: string | null;
  marketPriceUpdatedAt: Date | null;
  variant: string;
  error?: string;
}> {
  const query = setNumber ? `${cardName} ${setNumber}` : cardName;
  const result = await fetchPokemonCardPrice(query, rarity);

  if (result.marketPrice !== null) {
    return {
      marketPrice: result.marketPrice,
      marketPriceSource: result.priceSource,
      marketPriceUpdatedAt: result.updatedAt,
      variant: result.variant,
    };
  }

  return {
    marketPrice: null,
    marketPriceSource: null,
    marketPriceUpdatedAt: null,
    variant: result.variant,
    error: result.error,
  };
}
