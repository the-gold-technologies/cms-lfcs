-- SEO addresses pointed at https://lfgos.com; the website is https://lfcsschools.com.
-- Only web addresses (http/https, with or without www) change; email addresses such as
-- info@lfgos.com are left as they are. No rows are added or deleted.

-- Page SEO: canonical URL and JSON-LD schema of every page
UPDATE "Page"
SET "canonicalUrl" = regexp_replace("canonicalUrl", 'https?://(www\.)?lfgos\.com', 'https://lfcsschools.com', 'g')
WHERE "canonicalUrl" ~ 'https?://(www\.)?lfgos\.com';

UPDATE "Page"
SET "schema" = regexp_replace("schema", 'https?://(www\.)?lfgos\.com', 'https://lfcsschools.com', 'g')
WHERE "schema" ~ 'https?://(www\.)?lfgos\.com';

-- Global SEO: organization schema, robots.txt sitemap line and any uploaded sitemap
UPDATE "GlobalConfig"
SET "schema" = regexp_replace("schema", 'https?://(www\.)?lfgos\.com', 'https://lfcsschools.com', 'g')
WHERE "schema" ~ 'https?://(www\.)?lfgos\.com';

UPDATE "GlobalConfig"
SET "robotsTxt" = regexp_replace("robotsTxt", 'https?://(www\.)?lfgos\.com', 'https://lfcsschools.com', 'g')
WHERE "robotsTxt" ~ 'https?://(www\.)?lfgos\.com';

UPDATE "GlobalConfig"
SET "sitemapCustomContent" = regexp_replace("sitemapCustomContent", 'https?://(www\.)?lfgos\.com', 'https://lfcsschools.com', 'g')
WHERE "sitemapCustomContent" ~ 'https?://(www\.)?lfgos\.com';

-- School Franchise city pages and blog posts: canonical URL and extra JSON-LD
UPDATE "FranchiseCity"
SET "canonicalUrl" = regexp_replace("canonicalUrl", 'https?://(www\.)?lfgos\.com', 'https://lfcsschools.com', 'g')
WHERE "canonicalUrl" ~ 'https?://(www\.)?lfgos\.com';

UPDATE "FranchiseCity"
SET "schema" = regexp_replace("schema", 'https?://(www\.)?lfgos\.com', 'https://lfcsschools.com', 'g')
WHERE "schema" ~ 'https?://(www\.)?lfgos\.com';

UPDATE "BlogPost"
SET "canonicalUrl" = regexp_replace("canonicalUrl", 'https?://(www\.)?lfgos\.com', 'https://lfcsschools.com', 'g')
WHERE "canonicalUrl" ~ 'https?://(www\.)?lfgos\.com';

UPDATE "BlogPost"
SET "schema" = regexp_replace("schema", 'https?://(www\.)?lfgos\.com', 'https://lfcsschools.com', 'g')
WHERE "schema" ~ 'https?://(www\.)?lfgos\.com';

-- Default robots.txt for a new install (matches schema.prisma)
ALTER TABLE "GlobalConfig" ALTER COLUMN "robotsTxt" SET DEFAULT 'User-agent: *
Allow: /

Sitemap: https://lfcsschools.com/sitemap.xml';
