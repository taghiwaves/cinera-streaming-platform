CREATE TABLE IF NOT EXISTS catalog_titles (
  id text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  kind text NOT NULL CHECK (kind IN ('movie', 'series')),
  title_en text NOT NULL,
  title_de text NOT NULL,
  description_en text NOT NULL,
  description_de text NOT NULL,
  year integer NOT NULL CHECK (year BETWEEN 1900 AND 2100),
  rating numeric(3,1) NOT NULL CHECK (rating BETWEEN 0 AND 10),
  age text NOT NULL,
  genres_en text[] NOT NULL DEFAULT '{}',
  genres_de text[] NOT NULL DEFAULT '{}',
  duration integer,
  seasons integer,
  cast_members text[] NOT NULL DEFAULT '{}',
  director text NOT NULL,
  poster text NOT NULL,
  artwork text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((kind = 'movie' AND duration > 0) OR (kind = 'series' AND seasons > 0))
);

CREATE INDEX IF NOT EXISTS catalog_titles_created_at_idx ON catalog_titles (created_at DESC);

CREATE TABLE IF NOT EXISTS admin_login_attempts (
  ip_hash text PRIMARY KEY,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  attempts integer NOT NULL DEFAULT 0
);
