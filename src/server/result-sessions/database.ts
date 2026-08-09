import postgres, { type Sql } from "postgres";

let client: Sql | undefined;

export function resultSessionDatabase(): Sql {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Result session persistence is not configured.");
  }
  client ??= postgres(connectionString, {
    prepare: false,
    max: 2,
    connect_timeout: 10,
    idle_timeout: 20,
  });
  return client;
}

export async function withResultSessionTransaction<T>(
  operation: (sql: postgres.TransactionSql) => Promise<T>,
): Promise<T> {
  return resultSessionDatabase().begin(operation) as Promise<T>;
}
