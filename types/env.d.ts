declare global {
  namespace NodeJS {
    interface ProcessEnv {
      DB_URL: string;
      REDIS_URL: string;
    }
  }
}
