import { pgTable, serial, varchar, text, integer, } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 256 }).notNull(),
    username: varchar('username', { length: 256 }).notNull().unique(),
    password: varchar('password', { length: 256 }).notNull()
});

export const todos = pgTable('todos', {
    id: serial('id').primaryKey(),
    user_id: integer('user_id').references(() => users.id).notNull(),
    surah: text('surah').notNull(),
    ayat: text('ayat').notNull(),
    note: text('note').notNull(),
    status: varchar('status', { length: 50 }).default('pending').notNull()
});