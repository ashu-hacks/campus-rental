// Drizzle ORM ke PostgreSQL tools import kar rahe hain tables aur columns banane ke liye
import {
  pgTable,    // Naya database table define karne ke liye
  uuid,       // Unique random IDs ke liye (1, 2, 3 ki jagah secure unguessable ID)
  text,       // Normal strings/text store karne ke liye (naam, title, description)
  integer,    // Whole numbers ke liye (paise/price ke liye best, decimal bugs nahi aate)
  timestamp,  // Date aur exact time store karne ke liye
  pgEnum,     // Fixed allowed options set karne ke liye (taaki galat value save na ho)
} from 'drizzle-orm/pg-core';

// ==========================================
// 1. ENUMS (Database level par fixed choices)
// ==========================================

// Student kis platform par baat karna chahta hai (sirf ye 3 values allowed hain)
export const contactMethodEnum = pgEnum('contact_method', [
  'WHATSAPP',
  'TELEGRAM',
  'TEAMS',
]);

// Item kis purpose ke liye listed hai (sirf Rent, sirf Sell, ya Dono)
export const listingTypeEnum = pgEnum('listing_type', ['RENT', 'SELL', 'BOTH']);

// Jab borrower request bhejega, tab woh kya choose karta hai (Rent ya Buy/Sell)
export const transactionTypeEnum = pgEnum('transaction_type', ['RENT', 'SELL']);

// Item ka current status kya hai marketplace par
export const listingStatusEnum = pgEnum('listing_status', [
  'AVAILABLE', // Abhi rent/buy ke liye available hai
  'RENTED',    // Kisi ne rent par liya hua hai (temporarily unavailable)
  'SOLD',      // Item bik chuka hai (permanently unavailable)
]);

// Request se lekar QR scan tak transaction ke saare stages
export const handoffStatusEnum = pgEnum('handoff_status', [
  'REQUESTED',      // Borrower ne request bheji hai (Owner ka contact abhi locked hai)
  'APPROVED',       // Owner ne roll no. dekh kar approve kiya (Contact unlocked + Pickup QR ready)
  'ACTIVE_RENTAL',  // Pickup QR scan ho gaya, item borrower ke paas hai (Ab Return QR active hai)
  'COMPLETED',      // Item wapas mil gaya (ya SELL ke case mein handover complete ho gaya)
  'REJECTED',       // Owner ne request mana kar di
  'CANCELLED',      // Borrower ne khud request cancel kar di
]);

// ==========================================
// 2. USERS TABLE (Students ka profile data)
// ==========================================
export const users = pgTable('users', {
  // Har user ki unique ID; defaultRandom() khud ek naya UUID generate karega
  id: uuid('id').defaultRandom().primaryKey(),

  // Student ka poora naam; notNull() matlab ye khali nahi chhod sakte
  name: text('name').notNull(),

  // College email; unique() matlab ek email se 2 accounts nahi ban sakte
  email: text('email').notNull().unique(),

  // College Roll No. / ID; unique() se duplicate IDs block rahengi
  studentId: text('student_id').notNull().unique(),

  // Encrypted/Hashed password (kabhi plain password store nahi karenge)
  passwordHash: text('password_hash').notNull(),

  // User ki pasand ka contact platform (WHATSAPP / TELEGRAM / TEAMS)
  contactMethod: contactMethodEnum('contact_method').notNull(),

  // Chosen platform ka handle (Phone no., @telegram_username, ya Teams email)
  contactHandle: text('contact_handle').notNull(),

  // Account kab bana; defaultNow() current time apne aap save kar dega
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ==========================================
// 3. LISTINGS TABLE (Rent / Sell / Both items)
// ==========================================
export const listings = pgTable('listings', {
  // Har listing ki unique ID
  id: uuid('id').defaultRandom().primaryKey(),

  // Foreign Key: Ye item kis user ka hai (users table ki ID se juda hai)
  // onDelete: 'cascade' -> Agar user account delete kare, toh uski listings bhi delete ho jayein
  ownerId: uuid('owner_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),

  // Item ka naam (jaise "Casio Scientific Calculator")
  title: text('title').notNull(),

  // Item ki condition aur details
  description: text('description').notNull(),

  // Category (jaise "Electronics", "Books", "Lab Coat")
  category: text('category').notNull(),

  // Item RENT par hai, SELL par, ya BOTH
  listingType: listingTypeEnum('listing_type').notNull(),

  // Ek din ka rent (₹ mein); isme .notNull() nahi hai kyunki SELL-only item mein ye khali (null) rahega
  rentPricePerDay: integer('rent_price_per_day'),

  // Bechna ho toh total price (₹ mein); RENT-only item mein ye khali (null) rahega
  sellPrice: integer('sell_price'),

  // Security deposit (₹ mein); agar user kuch na dale toh default 0 set hoga
  depositAmount: integer('deposit_amount').default(0),

  // Item ki photo ka cloud URL (baad mein Cloudinary se aayega, abhi optional hai)
  imageUrl: text('image_url'),

  // Item available hai ya nahi; naya item post hote hi default 'AVAILABLE' rahega
  status: listingStatusEnum('status').default('AVAILABLE').notNull(),

  // Listing kab post hui
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ==========================================
// 4. HANDOFFS TABLE (Approval + QR Verification)
// ==========================================
export const handoffs = pgTable('handoffs', {
  // Har request/transaction ki unique ID
  id: uuid('id').defaultRandom().primaryKey(),

  // Kis item ke liye request aayi hai (listings table se link)
  listingId: uuid('listing_id')
    .notNull()
    .references(() => listings.id, { onDelete: 'cascade' }),

  // Item ke malik (owner) ki ID
  ownerId: uuid('owner_id')
    .notNull()
    .references(() => users.id),

  // Jo student item maang raha hai (borrower/buyer) uski ID
  borrowerId: uuid('borrower_id')
    .notNull()
    .references(() => users.id),

  // Borrower ne RENT chuna hai ya SELL (khaas kar jab listing 'BOTH' ho)
  transactionType: transactionTypeEnum('transaction_type').notNull(),

  // Pickup ke time scan hone wala secret QR code token (auto-generated unique UUID)
  pickupToken: uuid('pickup_token').defaultRandom().notNull().unique(),

  // Return ke time scan hone wala secret QR code token (sirf RENT mein use hoga)
  returnToken: uuid('return_token').defaultRandom().unique(),

  // Current stage kya hai; request bhejte hi default 'REQUESTED' rahega
  status: handoffStatusEnum('status').default('REQUESTED').notNull(),

  // Exact kis time par Pickup QR scan hua (jab tak scan nahi hota, ye null rahega)
  pickedUpAt: timestamp('picked_up_at'),

  // Exact kis time par Return QR scan hua (wapas milne par timestamp save hoga)
  returnedAt: timestamp('returned_at'),

  // Request kab bheji gayi thi
  createdAt: timestamp('created_at').defaultNow().notNull(),
});