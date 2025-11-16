declare namespace NodeJS {
  interface ProcessEnv {
    GEMINI_API_KEY?: string;
    GEMINI_MODEL?: string;
    GEMINI_EMBED_MODEL?: string;
    DATABASE_URL?: string;
    JWT_SECRET?: string;
    NEXTAUTH_SECRET?: string;
    NEXTAUTH_URL?: string;
    WEB_ORIGIN?: string;
  }
}
