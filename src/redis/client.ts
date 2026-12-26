import Redis from "ioredis";
import { config } from "../config";

export const redis = new Redis(config.redisUrl, {
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => Math.min(times * 200, 2000)
});

export function cityKey(city: string): string {
  return `hotels:${city.toLowerCase()}`;
}

export async function saveHotels(city: string, hotels: Array&lt;{
  name: string; price: number; supplier: "Supplier A" | "Supplier B"; commissionPct: number;
}&gt;): Promise&lt;void&gt; {
  const key = cityKey(city);
  const pipeline = redis.pipeline();
  pipeline.del(key);
  for (const hotel of hotels) {
    pipeline.zadd(key, hotel.price, JSON.stringify(hotel));
  }
  pipeline.expire(key, config.cacheTtlSeconds);
  const result = await pipeline.exec();
  if (result?.some(([error]) =&gt; error)) throw new Error("Failed to persist hotel offers in Redis");
}

export async function getHotelsByPrice(
  city: string, minPrice?: number, maxPrice?: number
): Promise&lt;string[]&gt; {
  const min = minPrice ?? "-inf";
  const max = maxPrice ?? "+inf";
  return redis.zrangebyscore(cityKey(city), min, max);
}
