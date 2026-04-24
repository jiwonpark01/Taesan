import bcrypt from "bcrypt";
import { SignJWT, jwtVerify } from "jose";

export type JwtPayload = {
  userId: number;
  email: string;
  name: string;
  role: "user" | "admin";
};

const secretKey = new TextEncoder().encode(
  process.env.JWT_SECRET || "taesan-hackathon-secret-key",
);

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export async function signToken(payload: JwtPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);
}

export async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, secretKey);

  return {
    userId: Number(payload.userId),
    email: String(payload.email),
    name: String(payload.name),
    role: payload.role as "user" | "admin",
  };
}
