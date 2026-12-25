/** The 13 fields every row has, in every market. */
export type CarRow = {
  id: string; src: string; t: string; p: number; cur: string; eur: number;
  y: number; km: number; f: Fuel; g: Gear; city: string; img: string; u: string;
};
export type Fuel = "petrol" | "diesel" | "hybrid" | "electric";
export type Gear = "automatic" | "manual";

/**
 * live    read from the source within the last ten minutes
 * cached  real, but older, because a refresh is due or failed
 *         (for a partner feed: delivered within the last 24 hours)
 * none    the market has no listings yet, so there are no rows
 */
export type Mode = "live" | "cached" | "none";
export type CarsResponse = {
  cc: string; market: string; source: string; live: boolean; mode: Mode; message?: string;
  total: number; pages: number; page: number; fetchedAt: string; rows: (CarRow & { cc?: string })[];
};
export type Query = { make?: string; model?: string; fuel?: string; page?: number; limit?: number };
export type Named = { slug: string; name: string };
