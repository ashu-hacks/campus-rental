// this file is CLI of tool drazzle-kit ki cinfiguration(settings / rules) hai

import 'dotenv/config';  // unlocks for terminal to read the .env file
import { defineConfig } from 'drizzle-kit'; // helper function to structure and validate Drizzle CLI settings .
// drizzle-kit< Drizzle ka database management aur migration tool — jo tables banane aur update karne ka kaam karta ha>

export default defineConfig({ // exporting so ki drazzle kit configuration ko import krke padh sake
  out: './drizzle', // Jab tables/columns mein badlav honge toh unki history (migrations — database changes ka record) is folder mein save hogi 
  schema: './src/db/schema.ts',// Tables ka blueprint (schema) file
  dialect: 'postgresql',// Batata hai ki database PostgreSQL hai (MySQL ya SQLite nahi)
  dbCredentials: {  // Cloud database se judne ke liye connection/login details
    url: process.env.DATABASE_URL!, // !- shows it should not be missin'
  },
});