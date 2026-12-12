import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { mcp } from "@better-auth/mcp";
import { cimd } from "@better-auth/cimd";
import { fetchClientMetadataResource } from "@better-auth/cimd/node";
import { pool } from "./db";
import { TEAMS } from "./teams";

export const BASE_URL = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const MCP_RESOURCE = `${BASE_URL}/api/mcp`;
export const platformResource = (slug: string) => `${BASE_URL}/api/mcp/${slug}`;
export const PLATFORM_RESOURCES = TEAMS.map((t) => platformResource(t.slug));

export const auth = betterAuth({
  appName: "Axelon",
  baseURL: BASE_URL,
  database: pool,
  trustedOrigins: (() => {
    const u = new URL(BASE_URL);
    const www = u.hostname.startsWith("www.") ? u.hostname.slice(4) : `www.${u.hostname}`;
    return [BASE_URL, `${u.protocol}//${www}`];
  })(),
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET, prompt: "select_account" } }
      : {},
  account: { accountLinking: { enabled: true, trustedProviders: ["google"] } },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      plan: { type: "string", required: false, defaultValue: "gratis", input: false },
      planUntil: { type: "date", required: false, input: false },
      role: { type: "string", required: false, defaultValue: "user", input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
  },
  rateLimit: { enabled: true, window: 60, max: 100 },
  // Plugin JWT punya route /token sendiri; dimatikan supaya tidak bentrok dengan OAuth.
  disabledPaths: ["/token"],
  plugins: [
    jwt({ disableSettingJwtHeader: true }),
    // Axelon jadi server OAuth untuk konektor MCP (Claude Desktop / claude.ai / Claude Code).
    mcp({
      loginPage: "/masuk",
      consentPage: "/izin",
      resource: MCP_RESOURCE,
      resources: PLATFORM_RESOURCES,
      clientRegistrationDefaultResources: [MCP_RESOURCE, ...PLATFORM_RESOURCES],
      allowDynamicClientRegistration: true,
      allowUnauthenticatedClientRegistration: true,
    }),
    cimd({ fetchClientMetadataResource, metadataProfile: "mcp-2026-07-28" }),
    nextCookies(),
  ],
});

export const googleReady = () => !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET;
