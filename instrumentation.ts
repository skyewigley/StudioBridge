export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  // Refuse to start if any required variable is missing or invalid.
  const { getEnv } = await import("@/lib/env");
  try {
    getEnv();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
