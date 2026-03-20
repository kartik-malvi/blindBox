export const appConfig = {
  name: "Shopline Blind Box",
  tagline: "Curated certainty. Weighted chaos. One luxury reveal."
};

export function getRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function getBaseUrl() {
  return process.env.APP_URL ?? process.env.NEXTAUTH_URL ?? "http://localhost:3000";
}
