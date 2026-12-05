import type { CoinCategory } from "@/types/market";

export type CoinMeta = {
  id: string;
  symbol: string;
  name: string;
  category: CoinCategory;
  basePrice: number;
  marketCap: number;
  volume24h: number;
  color: string;
};

// Tracked cryptocurrency universe (35 top assets across key sectors)
export const COINS: CoinMeta[] = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin", category: "Majors", basePrice: 92450, marketCap: 1820000000000, volume24h: 38500000000, color: "#F7931A" },
  { id: "ethereum", symbol: "ETH", name: "Ethereum", category: "Majors", basePrice: 3420, marketCap: 410000000000, volume24h: 19200000000, color: "#627EEA" },
  { id: "solana", symbol: "SOL", name: "Solana", category: "Layer 1", basePrice: 215, marketCap: 101000000000, volume24h: 7400000000, color: "#14F195" },
  { id: "ripple", symbol: "XRP", name: "XRP", category: "Payments", basePrice: 2.45, marketCap: 140000000000, volume24h: 8900000000, color: "#23292F" },
  { id: "binancecoin", symbol: "BNB", name: "BNB", category: "Layer 1", basePrice: 655, marketCap: 95000000000, volume24h: 1800000000, color: "#F3BA2F" },
  { id: "cardano", symbol: "ADA", name: "Cardano", category: "Layer 1", basePrice: 0.88, marketCap: 31000000000, volume24h: 1450000000, color: "#0033AD" },
  { id: "dogecoin", symbol: "DOGE", name: "Dogecoin", category: "Memes", basePrice: 0.38, marketCap: 55000000000, volume24h: 4200000000, color: "#C2A633" },
  { id: "tron", symbol: "TRX", name: "TRON", category: "Layer 1", basePrice: 0.22, marketCap: 19000000000, volume24h: 950000000, color: "#EF0027" },
  { id: "avalanche-2", symbol: "AVAX", name: "Avalanche", category: "Layer 1", basePrice: 42.5, marketCap: 17200000000, volume24h: 890000000, color: "#E84142" },
  { id: "chainlink", symbol: "LINK", name: "Chainlink", category: "DeFi", basePrice: 22.8, marketCap: 13800000000, volume24h: 1100000000, color: "#375BD2" },
  { id: "polkadot", symbol: "DOT", name: "Polkadot", category: "Layer 1", basePrice: 8.9, marketCap: 12500000000, volume24h: 680000000, color: "#E6007A" },
  { id: "sui", symbol: "SUI", name: "Sui", category: "Layer 1", basePrice: 3.45, marketCap: 9800000000, volume24h: 1650000000, color: "#4CA2FF" },
  { id: "near", symbol: "NEAR", name: "NEAR Protocol", category: "AI & Data", basePrice: 6.85, marketCap: 8300000000, volume24h: 790000000, color: "#000000" },
  { id: "aptos", symbol: "APT", name: "Aptos", category: "Layer 1", basePrice: 12.4, marketCap: 6200000000, volume24h: 540000000, color: "#202124" },
  { id: "pepe", symbol: "PEPE", name: "Pepe", category: "Memes", basePrice: 0.0000195, marketCap: 8200000000, volume24h: 2300000000, color: "#56A844" },
  { id: "render-token", symbol: "RENDER", name: "Render", category: "AI & Data", basePrice: 8.95, marketCap: 4600000000, volume24h: 480000000, color: "#D1242B" },
  { id: "fetch-ai", symbol: "FET", name: "Artificial Superintelligence", category: "AI & Data", basePrice: 1.65, marketCap: 4200000000, volume24h: 410000000, color: "#1D2B53" },
  { id: "shiba-inu", symbol: "SHIB", name: "Shiba Inu", category: "Memes", basePrice: 0.000025, marketCap: 14700000000, volume24h: 1200000000, color: "#FFA409" },
  { id: "litecoin", symbol: "LTC", name: "Litecoin", category: "Payments", basePrice: 104.5, marketCap: 7800000000, volume24h: 620000000, color: "#345D9D" },
  { id: "uniswap", symbol: "UNI", name: "Uniswap", category: "DeFi", basePrice: 11.2, marketCap: 6700000000, volume24h: 390000000, color: "#FF007A" },
  { id: "arbitrum", symbol: "ARB", name: "Arbitrum", category: "Layer 2", basePrice: 0.92, marketCap: 3700000000, volume24h: 310000000, color: "#28A0F0" },
  { id: "optimism", symbol: "OP", name: "Optimism", category: "Layer 2", basePrice: 2.15, marketCap: 2700000000, volume24h: 290000000, color: "#FF0420" },
  { id: "injective-protocol", symbol: "INJ", name: "Injective", category: "DeFi", basePrice: 26.5, marketCap: 2600000000, volume24h: 220000000, color: "#00F2FE" },
  { id: "kaspa", symbol: "KAS", name: "Kaspa", category: "Layer 1", basePrice: 0.165, marketCap: 4100000000, volume24h: 180000000, color: "#70C7BA" },
  { id: "bittensor", symbol: "TAO", name: "Bittensor", category: "AI & Data", basePrice: 540.0, marketCap: 3900000000, volume24h: 260000000, color: "#2B2B2B" },
  { id: "polygon-ecosystem-token", symbol: "POL", name: "Polygon", category: "Layer 2", basePrice: 0.58, marketCap: 4500000000, volume24h: 340000000, color: "#8247E5" },
  { id: "stellar", symbol: "XLM", name: "Stellar", category: "Payments", basePrice: 0.48, marketCap: 14500000000, volume24h: 1500000000, color: "#14B6E7" },
  { id: "cosmos", symbol: "ATOM", name: "Cosmos", category: "Layer 1", basePrice: 8.45, marketCap: 3300000000, volume24h: 210000000, color: "#2E3148" },
  { id: "internet-computer", symbol: "ICP", name: "Internet Computer", category: "AI & Data", basePrice: 11.8, marketCap: 5600000000, volume24h: 240000000, color: "#F15A24" },
  { id: "monero", symbol: "XMR", name: "Monero", category: "Payments", basePrice: 162.0, marketCap: 2980000000, volume24h: 110000000, color: "#FF6600" },
  { id: "immutable-x", symbol: "IMX", name: "Immutable", category: "Layer 2", basePrice: 1.85, marketCap: 3100000000, volume24h: 160000000, color: "#0D2040" },
  { id: "aave", symbol: "AAVE", name: "Aave", category: "DeFi", basePrice: 210.0, marketCap: 3150000000, volume24h: 270000000, color: "#B6509E" },
  { id: "stacks", symbol: "STX", name: "Stacks", category: "Layer 2", basePrice: 2.10, marketCap: 3100000000, volume24h: 190000000, color: "#5546FF" },
  { id: "the-open-network", symbol: "TON", name: "Toncoin", category: "Layer 1", basePrice: 6.40, marketCap: 16300000000, volume24h: 420000000, color: "#0098EA" },
  { id: "celestia", symbol: "TIA", name: "Celestia", category: "Layer 1", basePrice: 7.20, marketCap: 3050000000, volume24h: 280000000, color: "#7B2BF9" },
];

export const COIN_CATEGORIES: CoinCategory[] = [
  "Majors",
  "Layer 1",
  "DeFi",
  "AI & Data",
  "Layer 2",
  "Memes",
  "Payments",
];

export const COIN_BY_ID: Record<string, CoinMeta> = Object.fromEntries(
  COINS.map((c) => [c.id, c])
);
