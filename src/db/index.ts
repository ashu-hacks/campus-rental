import {neon} from '@neondatabase/serverless';  // library-which sends message to neondb 
import {drizzle} from 'drizzle-orm/neon-http';  // importing translator (converta ts code to db language(SQL))

if (!process.env.DATABASE_URL){  //checks if the DATABASE_URL is there or not in process.env
    throw new Error("DATABASE_URL NOT FOUND in .env file!!");
}

const sql = neon(process.env.DATABASE_URL);// with the help of this address we are asking to setup  a connection.(from .env files)
export const db = drizzle(sql);