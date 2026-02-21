# Gator – RSS Feed Aggregator CLI

Gator is a CLI application I built using **TypeScript**, **PostgreSQL**, and **Drizzle ORM**.
It allows users to register, add RSS feeds, follow feeds, aggregate posts in the background, and browse the latest posts from the feeds they follow.

This project focuses on:

* Database design
* Migrations with Drizzle Kit
* CLI command handling
* Middleware patterns
* Long-running background processes
* Working with RSS feeds

---

# Requirements

To run this project, you need:

* Node.js (v18 or newer recommended)
* npm
* PostgreSQL installed and running locally
* A PostgreSQL database created for the project

---

#  Setup

## 1. Clone the repository

```bash
git clone https://github.com/RuaHuwari/aggregator.git
cd aggregator
```

---

## 2. Install dependencies

```bash
npm install
```

---

## 3. Create the database

Inside PostgreSQL:

```sql
CREATE DATABASE gator;
```

---

## 4. Environment variables

Create a `.env` file in the root of the project:

```
DATABASE_URL=postgres://username:password@localhost:5432/gator
```

Make sure the credentials match your PostgreSQL setup.

---

## 5. Run migrations

Generate migrations (if needed):

```bash
npx drizzle-kit generate
```

Push schema to the database:

```bash
npx drizzle-kit push
```

This will create all necessary tables:

* users
* feeds
* feed_follows
* posts

---

# Config File

The CLI keeps track of the currently logged-in user using a config file.

Create this file:

```
~/.gatorconfig.json
```

Example:

```json
{
  "currentUserName": "your-username"
}
```

This file is updated when you log in.

---

# Running the CLI

If using ts-node / dev script:

```bash
npm run dev
```

If compiled:

```bash
node dist/index.js
```

---

# Commands

## User Commands

### Register a user

```
npm run start register username
```
This registers a new user and loggs into his account;
### Login

```
npm run start login username
```
This logs in to a new user only if he is regestered in the database.
---
### Reset the database
```
npm run start reset
```

## Feed Commands

### Add a feed

```
npm run start addfeed "Feed Name" https://example.com/rss
```

This associates the feed with the currently logged-in user.

---

### List all feeds

```
npm run start feeds
```

Shows:

* Feed name
* Feed URL
* User who created it

---
### follow a feed
```
npm run start follow feedurl 
```
This make the currently logged in user follow the given feed

### unfollow a feed 
```
npm run start unfollow url
```
This makes the currently logged in user unfollow the given url

### following
```
npm run start following
```
This lists the feeds the current user is following
## Aggregator

Start the feed scraper:

```
npm run start agg 1m
```

You can pass durations like:

* `500ms`
* `10s`
* `1m`
* `1h`

When running:

* It continuously fetches feeds
* Saves new posts to the database
* Avoids duplicate posts (URL is unique)
* Can be stopped using **Ctrl + C**

The intended usage is to leave this running in one terminal while using the CLI in another.

---

## Browse Posts

```
npm run start browse
```

Optional limit:

```
npm run start browse 5
```

This shows the most recent posts from feeds followed by the logged-in user.

---

# Implementation Notes

* Foreign keys use `ON DELETE CASCADE` to prevent orphan records.
* Feed URLs are unique to prevent duplicate feeds.
* Post URLs are unique to prevent duplicate entries.
* The aggregator always fetches the least recently fetched feed first.
* Middleware is used to enforce logged-in routes.

---
