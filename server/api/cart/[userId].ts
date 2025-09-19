import { redis } from "../../utils/redis";

export default defineEventHandler(async (event) => {
  const userId = event.context.params!.userId;

  if (event.method === "GET") {
    const data = await redis.get(`cart:${userId}`);
    return data ? JSON.parse(data) : { items: [] };
  }

  if (event.method === "POST") {
    const body = await readBody(event);
    await redis.set(
      `cart:${userId}`,
      JSON.stringify(body),
      "EX",
      60 * 60 * 24 * 14
    );
    return { ok: true };
  }

  if (event.method === "DELETE") {
    await redis.del(`cart:${userId}`);
    return { ok: true };
  }
});
