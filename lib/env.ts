import { z } from "zod";

const envSchema = z.object({
  BRIDGE_API_KEY: z
    .string()
    .min(32, "must be at least 32 characters (use `openssl rand -hex 32`)"),
  BOOKING_API_URL: z.url({ protocol: /^https?$/ }),
  BOOKING_USERNAME: z.string().min(1),
  BOOKING_PASSWORD: z.string().min(1),
});

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | undefined;

/**
 * Validated server environment. Parsed lazily so `next build` does not need
 * runtime secrets. Error messages name the variable, never its value.
 */
export function getEnv(): Env {
  if (cachedEnv) return cachedEnv;

  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration — ${problems}`);
  }

  cachedEnv = result.data;
  return cachedEnv;
}
