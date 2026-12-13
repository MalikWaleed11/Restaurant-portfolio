import { attachDatabasePool } from "@vercel/functions";
import { cacheLife, cacheTag } from "next/cache";
import { Pool } from "pg";
import { fingerprintReview } from "@/lib/review-tokens";
import type { NewReview, PublishedReview } from "@/lib/reviews";

/*
 * Where reviews are kept: a Postgres database (Neon, added to the Vercel
 * project from its Storage tab, which sets DATABASE_URL). The table is made
 * the first time it's needed, so there's nothing to set up by hand.
 */

export const REVIEWS_TAG = "reviews";

/** Reviews one email address can have waiting for approval at once. */
const PENDING_PER_EMAIL = 3;
/** Reviews waiting in total, so a flood of spam can't fill the database. */
const PENDING_TOTAL = 50;

const databaseUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

/** True once a database is connected to the site. */
export const reviewsEnabled = () => databaseUrl() !== "";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS portfolio_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL DEFAULT '',
  email text NOT NULL,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published')),
  token_hash text NOT NULL,
  fingerprint text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);
CREATE INDEX IF NOT EXISTS portfolio_reviews_published
  ON portfolio_reviews (published_at DESC) WHERE status = 'published';
`;

let pool: Pool | undefined;
let schema: Promise<void> | undefined;

/** One small pool per server instance, made on first use. */
async function db() {
  if (!pool) {
    pool = new Pool({
      connectionString: databaseUrl(),
      max: 5,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 10_000,
    });
    // Closes idle connections before a Vercel function instance suspends.
    attachDatabasePool(pool);
  }
  schema ??= pool.query(SCHEMA).then(
    () => undefined,
    (error: unknown) => {
      schema = undefined; // Try again next time.
      throw error;
    },
  );
  await schema;
  return pool;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type SaveResult =
  | { kind: "saved"; id: string }
  /** The same review from the same person is already in. */
  | { kind: "duplicate" }
  /** Too many reviews from this address are waiting for approval. */
  | { kind: "too-many-from-you" }
  /** Too many reviews in total are waiting for approval. */
  | { kind: "too-many" };

/** Stores a new review as waiting for approval. */
export async function saveReview(review: NewReview, tokenHash: string): Promise<SaveResult> {
  const sql = await db();
  const fingerprint = fingerprintReview(review);

  const { rows: counts } = await sql.query<{ duplicate: boolean; mine: number; total: number }>(
    `SELECT
       EXISTS (SELECT 1 FROM portfolio_reviews WHERE fingerprint = $1) AS duplicate,
       (SELECT count(*)::int FROM portfolio_reviews WHERE status = 'pending' AND email = $2) AS mine,
       (SELECT count(*)::int FROM portfolio_reviews WHERE status = 'pending') AS total`,
    [fingerprint, review.email],
  );
  const { duplicate, mine, total } = counts[0];
  if (duplicate) return { kind: "duplicate" };
  if (mine >= PENDING_PER_EMAIL) return { kind: "too-many-from-you" };
  if (total >= PENDING_TOTAL) return { kind: "too-many" };

  const { rows } = await sql.query<{ id: string }>(
    `INSERT INTO portfolio_reviews (name, role, email, rating, review, token_hash, fingerprint)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (fingerprint) DO NOTHING
     RETURNING id`,
    [review.name, review.role, review.email, review.rating, review.review, tokenHash, fingerprint],
  );
  return rows[0] ? { kind: "saved", id: rows[0].id } : { kind: "duplicate" };
}

/** Removes a review whose notification email couldn't be sent. */
export async function forgetReview(id: string) {
  const sql = await db();
  await sql.query("DELETE FROM portfolio_reviews WHERE id = $1 AND status = 'pending'", [id]);
}

export type ReviewForModeration = PublishedReview & { email: string; status: "pending" | "published" };

/** The review an approval link points to, if the link is genuine. */
export async function findReview(id: string, tokenHash: string): Promise<ReviewForModeration | null> {
  if (!UUID.test(id)) return null;
  const sql = await db();
  const { rows } = await sql.query(
    `SELECT id, name, role, email, rating, review, status, coalesce(published_at, created_at) AS at
     FROM portfolio_reviews WHERE id = $1 AND token_hash = $2`,
    [id, tokenHash],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    email: row.email,
    rating: row.rating,
    review: row.review,
    status: row.status,
    publishedAt: new Date(row.at).toISOString(),
  };
}

/** Puts a review on the site. False if the link isn't genuine. */
export async function publishReview(id: string, tokenHash: string) {
  if (!UUID.test(id)) return false;
  const sql = await db();
  const { rowCount } = await sql.query(
    `UPDATE portfolio_reviews SET status = 'published', published_at = coalesce(published_at, now())
     WHERE id = $1 AND token_hash = $2`,
    [id, tokenHash],
  );
  return rowCount === 1;
}

/** Deletes a review, published or not. False if the link isn't genuine. */
export async function deleteReview(id: string, tokenHash: string) {
  if (!UUID.test(id)) return false;
  const sql = await db();
  const { rowCount } = await sql.query("DELETE FROM portfolio_reviews WHERE id = $1 AND token_hash = $2", [
    id,
    tokenHash,
  ]);
  return rowCount === 1;
}

/**
 * The published reviews, newest first. Cached, so the homepage stays fast:
 * publishing or deleting a review refreshes it straight away.
 */
export async function getPublishedReviews(): Promise<PublishedReview[]> {
  "use cache";
  cacheTag(REVIEWS_TAG);

  if (!reviewsEnabled()) {
    cacheLife("days");
    return [];
  }
  try {
    const sql = await db();
    const { rows } = await sql.query(
      `SELECT id, name, role, rating, review, published_at FROM portfolio_reviews
       WHERE status = 'published' ORDER BY published_at DESC LIMIT 24`,
    );
    cacheLife("days");
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      role: row.role,
      rating: row.rating,
      review: row.review,
      publishedAt: new Date(row.published_at).toISOString(),
    }));
  } catch (error) {
    // Show the section without reviews for now, and try again soon.
    console.error(`Reviews: couldn't load them (${error instanceof Error ? error.message : error}).`);
    cacheLife("minutes");
    return [];
  }
}
