import { NextRequest } from "next/server";
import db from "./db";

export async function rateLimit(req: NextRequest, limit: number, windowMs: number): Promise<boolean> {
  if (process.env.NODE_ENV === "development") {
    return true;
  }

  const ip = req.headers.get("x-forwarded-for") || (req as any).ip || "127.0.0.1";
  
  try {
    const now = new Date();
    const record = await db.rateLimit.findUnique({ where: { ip } });

    if (!record) {
      await db.rateLimit.create({ data: { ip, count: 1, lastReset: now } });
      return true;
    }

    const timePassedMs = now.getTime() - record.lastReset.getTime();

    if (timePassedMs > windowMs) {
      await db.rateLimit.update({
        where: { ip },
        data: { count: 1, lastReset: now }
      });
      return true;
    }

    if (record.count >= limit) {
      return false;
    }

    await db.rateLimit.update({
      where: { ip },
      data: { count: { increment: 1 } }
    });

    return true;
  } catch (error) {
    console.error("Rate limit error:", error);
    // Fallback to allow if DB fails, to prevent locking everyone out
    return true;
  }
}
