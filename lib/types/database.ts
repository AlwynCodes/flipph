// Placeholder types so the app compiles before you've generated real ones.
//
// Once your Supabase project is running schema.sql, generate accurate
// types with:
//
//   npx supabase gen types typescript --project-id <your-project-ref> > lib/types/database.ts
//
// That command overwrites this file with full type coverage for every
// table, enum, and relationship, which will make queries fully typed.

export type Database = {
  public: {
    Tables: Record<string, { Row: Record<string, unknown> }>;
    Enums: Record<string, string>;
  };
};
