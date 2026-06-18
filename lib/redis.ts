import { createClient } from "redis";

type Redis = ReturnType<typeof createClient>;

let client: Redis | null = null;

export async function getRedis(): Promise<Redis> {
  if (!client) {
    client = createClient({ url: process.env.REDIS_URL! });
    client.on("error", (err) => console.error("Redis error: ", err));
    await client.connect();
  }

  return client;
}
