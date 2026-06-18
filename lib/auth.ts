import { encodeBase32LowerCaseNoPadding } from "@oslojs/encoding";
import { getRedis } from "./redis";
import { timingSafeEqual } from "crypto";
import { NewUser, User, users } from "./db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "./db";

interface Session {
  id: string;
  userId: string;
  expiresAt: Date;
  token: string;
}

const EXPIRATION_PERIOD = 30 * 24 * 60 * 60 * 1000;

function generateSessionKey(uuid: string): string {
  return `session:${uuid}`;
}

function randomUUID(): string {
  return crypto.randomUUID();
}

function createRandomToken(): string {
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  return encodeBase32LowerCaseNoPadding(bytes);
}

export async function createSession(userId: string): Promise<string> {
  const uuid = randomUUID();
  const token = createRandomToken();

  const newSession: Session = {
    id: uuid,
    userId,
    expiresAt: new Date(Date.now() + EXPIRATION_PERIOD),
    token,
  };

  const redis = await getRedis();

  await redis.set(generateSessionKey(uuid), JSON.stringify(newSession), {
    EX: EXPIRATION_PERIOD / 1000,
  });

  return `${uuid}:${token}`;
}

export async function validateSession(
  bearerToken: string,
): Promise<Session | null> {
  const values = bearerToken.split(":");

  if (values.length != 2) {
    return null;
  }

  const [uuid, token] = values;

  const redis = await getRedis();

  const sessionStringified = await redis.get(generateSessionKey(uuid));

  if (sessionStringified == null) {
    return null;
  }

  const session = JSON.parse(sessionStringified) as Session;

  session.expiresAt = new Date(session.expiresAt);

  const tokenBuffer = Buffer.from(token, "utf-8");

  const sessionTokenBuffer = Buffer.from(session.token, "utf-8");

  if (tokenBuffer.length !== sessionTokenBuffer.length) return null;
  if (!timingSafeEqual(sessionTokenBuffer, tokenBuffer)) {
    return null;
  }

  if (session.expiresAt <= new Date(Date.now())) {
    await redis.del(generateSessionKey(uuid));
    return null;
  }

  return session;
}

export async function createUser({
  name,
  email,
  password,
}: {
  name: string;
  email: string;
  password: string;
}): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  const hashPassword = await bcrypt.hash(password, salt);

  const newUser: NewUser = {
    name,
    email,
    hashPassword,
  };

  const [createdUser] = await db.insert(users).values(newUser).returning();

  return createdUser.id;
}

export async function retrieveUser(userId: string): Promise<User | null> {
  const fetchResult = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (fetchResult.length < 1) return null;

  const [user] = fetchResult;

  return user;
}
