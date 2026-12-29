-- Blog: the BlogPost table (posts are written in the CMS), the /blog page heading and SEO,
-- and a Blog link in the footer

CREATE TABLE "BlogPost" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL DEFAULT '',
    "content" TEXT NOT NULL DEFAULT '',
    "coverImage" TEXT,
    "coverImageAlt" TEXT,
    "category" TEXT NOT NULL DEFAULT '',
    "author" TEXT NOT NULL DEFAULT '',
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ctaHeading" TEXT NOT NULL DEFAULT '',
    "ctaText" TEXT NOT NULL DEFAULT '',
    "ctaButtonText" TEXT NOT NULL DEFAULT '',
    "ctaButtonLink" TEXT NOT NULL DEFAULT '',
    "faqs" JSONB NOT NULL DEFAULT '[]',
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "targetKeywords" TEXT,
    "canonicalUrl" TEXT,
    "noIndex" BOOLEAN NOT NULL DEFAULT false,
    "ogImage" TEXT,
    "schema" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "BlogPost_slug_key" ON "BlogPost"("slug");

-- /blog page: SEO record (SEO Management → Page SEO) and hero heading (Pages → Blog)
INSERT INTO "Page" ("id", "title", "slug", "type", "visibility", "isStatic", "metaTitle", "metaDescription", "targetKeywords", "canonicalUrl", "noIndex", "headingOptions", "createdAt", "updatedAt")
VALUES ('page-blog', 'Blog', 'blog', 'Media & Press', 'published', true, 'Blog | Little Flower Group of Schools', 'Guides and insights from Little Flower Group of Schools on starting a school in India, school franchise, CBSE affiliation and running a successful school.', 'how to start a school in India, school franchise, CBSE affiliation, school setup guide, LFCS blog', NULL, false, 'h1', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Section" ("id", "pageId", "type", "content", "order", "createdAt", "updatedAt")
SELECT 'section-blog-hero', "id", 'BlogHeroSection', '{"tagline":"Blog","headline":"Guides & Insights from","scriptAccent":"Little Flower","description":"Practical guides on starting and running a school in India, with ideas and updates from the Little Flower Group of Schools team."}'::jsonb, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "Page" WHERE "slug" = 'blog'
ON CONFLICT ("pageId", "type") DO NOTHING;

-- Footer: add "Blog" to the Quick Links column, after News & Events (skipped if already there)
UPDATE "GlobalConfig" g
SET "socialLinks" = jsonb_set(
  g."socialLinks"::jsonb,
  '{footerColumns}',
  (
    SELECT jsonb_agg(
      CASE
        WHEN col->>'title' = 'Quick Links'
          AND NOT EXISTS (
            SELECT 1 FROM jsonb_array_elements(col->'links') l WHERE l->>'url' = '/blog'
          )
        THEN jsonb_set(col, '{links}', (
          SELECT jsonb_agg(link ORDER BY pos)
          FROM (
            SELECT l AS link, (n * 2)::numeric AS pos
            FROM jsonb_array_elements(col->'links') WITH ORDINALITY AS e(l, n)
            UNION ALL
            SELECT '{"url":"/blog","label":"Blog"}'::jsonb,
              COALESCE(
                (SELECT n * 2 + 1 FROM jsonb_array_elements(col->'links') WITH ORDINALITY AS e2(l, n)
                 WHERE l->>'url' = '/news-&-events' LIMIT 1),
                1000000
              )::numeric
          ) AS ordered
        ))
        ELSE col
      END
      ORDER BY idx
    )
    FROM jsonb_array_elements(g."socialLinks"::jsonb->'footerColumns') WITH ORDINALITY AS c(col, idx)
  )
)
-- Only touches a footer that has a Quick Links column without a Blog link, so an empty or
-- missing footer is never rewritten (an empty jsonb_agg would otherwise null socialLinks)
WHERE jsonb_typeof(g."socialLinks"::jsonb->'footerColumns') = 'array'
  AND EXISTS (
    SELECT 1
    FROM jsonb_array_elements(g."socialLinks"::jsonb->'footerColumns') AS q(col)
    WHERE q.col->>'title' = 'Quick Links'
      AND jsonb_typeof(q.col->'links') = 'array'
      AND NOT EXISTS (
        SELECT 1 FROM jsonb_array_elements(q.col->'links') l WHERE l->>'url' = '/blog'
      )
  );
