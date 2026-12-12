import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { mcp } from "@better-auth/mcp";
import { cimd } from "@better-auth/cimd";
import { fetchClientMetadataResource } from "@better-auth/cimd/node";
import { pool } from "./db";
import { TEAMS } from "./teams";
import { batasiSesi } from "./perangkat";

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
  account: { accountLinking: { enabled: true } },
  databaseHooks: {
    session: {
      create: {
        // Batas perangkat: login baru menendang login paling lama di luar batas (lib/perangkat.ts).
        after: async (sess) => {
          await batasiSesi(sess.userId).catch((e) => console.error("batasi-sesi", e));
        },
      },
    },
    account: {
      create: {
        // Cegah pre-hijacking: kalau akun Google disambungkan ke akun email yang belum terverifikasi,
        // hapus password lokal & sesi lama (bisa milik orang lain yang daftar duluan), lalu tandai email terverifikasi.
        after: async (acc) => {
          if (acc.providerId !== "google") return;
          const c = await pool.connect();
          try {
            await c.query("begin");
            const u = await c.query<{ emailVerified: boolean }>(`select "emailVerified" from "user" where id=$1 for update`, [acc.userId]);
            if (u.rows[0]?.emailVerified) {
              await c.query("commit");
              return;
            }
            await c.query(`delete from account where "userId"=$1 and "providerId"='credential'`, [acc.userId]);
            await c.query(`delete from session where "userId"=$1`, [acc.userId]);
            // Token konektor Claude (MCP OAuth) yang mungkin dibuat pendaftar sebelumnya juga dicabut.
            for (const t of ["oauthAccessToken", "oauthRefreshToken", "oauthConsent"]) await c.query(`delete from "${t}" where "userId"=$1`, [acc.userId]);
            await c.query(`update "user" set "emailVerified"=true, "updatedAt"=now() where id=$1`, [acc.userId]);
            await c.query("commit");
          } catch (e) {
            await c.query("rollback").catch(() => undefined);
            console.error("google-link-hook", e);
            throw e;
          } finally {
            c.release();
          }
        },
      },
    },
  },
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
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    // Cegah pabrik akun gratis: maksimal 5 pendaftaran per IP per jam.
    customRules: { "/sign-up/email": { window: 3600, max: 5 } },
  },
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
