-- Blog: posts at /blog/<slug>, the /blog page heading and SEO, and a Blog link in the footer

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

-- First post (prisma/blog-posts-seed.json)
INSERT INTO "BlogPost" ("id", "slug", "title", "excerpt", "content", "coverImage", "coverImageAlt", "category", "author", "publishedAt", "ctaHeading", "ctaText", "ctaButtonText", "ctaButtonLink", "faqs", "isPublished", "metaTitle", "metaDescription", "targetKeywords", "canonicalUrl", "noIndex", "ogImage", "schema", "updatedAt")
VALUES ('blog-how-to-start-a-school-in-india', 'how-to-start-a-school-in-india', 'How to Start a School in India: A Complete Guide for Entrepreneurs in 2027', 'Many people dream of building a school. Few know where to begin. The papers, approvals and rules can look confusing at first.', '<p>Many people dream of building a school. Few know where to begin. The papers, approvals and rules can look confusing at first.</p><p>This guide explains <strong>how to start a school in India</strong> in simple steps. You will learn what you need before you spend money. You will also see where first time owners usually go wrong.</p><h2>How to Start a School in India: The Quick Answer</h2><p>To start a school in India, choose your school type and board. Then form a registered trust, society or company.</p><p>Next, arrange land, get state approvals, build the facilities, hire qualified teachers and apply for board affiliation.</p><p>Each state has its own rules, so check with your state education department first.</p><h2>Pick Your School Model and Board</h2><p>Start with a clear choice. Do you want a preschool, a K12 school or an international school? Each one needs a different budget and different approvals.</p><p>Next, pick your board. CBSE, ICSE, state boards and international boards all have their own rules. Many owners also choose a partner or franchise model.</p><p>It gives you a ready academic system and training. However, you still need local approval.</p><h2>School Setup Requirements India: The Legal Papers You Need First</h2><p>Paperwork comes before bricks. Most <strong>school setup requirements in India</strong> boards ask to follow the same pattern.</p><p>First, a registered society, trust or company must run the school. CBSE expects this body to be non proprietary, which means no single person owns the profit.</p><p>Second, you need a No Objection Certificate from the state government. It should name the classes the school will run.</p><p>Third, you need recognition from the state education department under the RTE Act. Fourth, you need proof of land in the school''s name or on a proper lease.</p><p>Finally, you will need safety papers. These include fire safety, building safety and a clean drinking water and sanitation certificate. Your school also needs a UDISE number.</p><h2>School Infrastructure Requirements: Land, Rooms and Safety</h2><p>Boards check your building before they approve you. <strong>School infrastructure requirements</strong> cover land size, classrooms and safety.</p><p>Land rules depend on your city. Bigger cities and state capitals usually need more land than small towns. Because CBSE updates these limits, read the latest affiliation bye laws before you buy anything.</p><p>Plan for these basics:</p><ul><li data-list="bullet">Bright, well ventilated classrooms with enough space per child.</li><li data-list="bullet">Science and computer labs for higher classes.</li><li data-list="bullet">A library and a playground.</li><li data-list="bullet">Clean toilets for boys and girls, plus safe drinking water.</li><li data-list="bullet">Fire exits, extinguishers and CCTV.</li></ul><p>Strong gates and trained guards also help parents trust you from day one.</p><h2>Starting a School Business: What Does It Really Cost?</h2><p><strong>Starting a school business</strong> needs more patience than most people expect. Land and building are the biggest costs. Teacher salaries come next, and CBSE expects pay as per state norms.</p><p>Costs vary a lot. Listings on Franchise India show preschool models from a few lakh rupees. In contrast, full schools with big campuses can need several crore rupees.</p><p>So make a simple plan. List your land and building cost first. Then add furniture, labs, transport and staff salaries. Keep money aside for the first two years of running costs. New schools rarely fill every seat in year one.</p><h2>The School Affiliation Process in Simple Steps</h2><p>Affiliation means your board agrees your school meets its standards. The <strong>school affiliation process</strong> for CBSE works like this.</p><p>First, finish your state NOC and recognition. Without these, you cannot apply.</p><p>Second, apply online on the CBSE SARAS portal. You will upload your trust papers, land documents, safety certificates and staff details.</p><p>Third, the board reviews your file. An inspection committee then visits your school to check facilities and records.</p><p>After the visit, the board decides on your case. Always keep your documents ready and matching. Even a small mismatch in an address can delay approval.</p><h2>Mistakes That Slow Down First Time School Owners</h2><p>Many owners buy land first, then find it does not meet the norms. Others open admissions before approvals arrive. Some hire teachers without proper qualifications.</p><p>Avoid these mistakes with a short checklist. Talk to your education department early. Get an expert to review your land papers. Then build a staff plan that meets board rules.</p><h2>Why Does the Right Partner Make the Journey Easier?</h2><p>You can do all this alone, but a good partner saves time. They guide you on papers, map your building, train your teachers and help you plan admissions.</p><p>Choose someone who explains costs clearly and tells you what is not possible. Honest advice early costs far less than a rejected application later.</p>', NULL, NULL, 'Start a School', '', '2026-12-29T00:00:00.000Z'::timestamp, 'Ready to Plan Your School?', 'You do not have to figure this out alone. Talk to our team about your city, budget and goals. A clear plan today saves you months of delay later.', '', '', '[{"q":"How do I start a school in India?","a":"Form a registered trust, society or company, arrange land, get state approvals, build the facilities, hire qualified staff and apply for board affiliation."},{"q":"How much does it cost to start a school in India?","a":"It depends on your city, land and school type. Preschool models can start from a few lakh rupees. Full K12 schools can need several crore rupees."},{"q":"What is the minimum land needed for a school?","a":"It depends on your board and city. CBSE sets a minimum land area, and big cities usually need more. Check the latest rules before you buy land."},{"q":"How long does school affiliation take?","a":"It varies by state and board. Plan for several months, and file your application early."},{"q":"Can I start a school without a franchise?","a":"Yes. You can build your own school, but a partner can help with academics, training and approvals."}]'::jsonb, true, 'How to Start a School in India: 2027 Guide | LFCS', 'Learn how to start a school in India in 2027: choosing a board, legal papers, land and infrastructure, costs and the CBSE affiliation process, step by step.', 'how to start a school in India, school setup requirements in India, school infrastructure requirements, starting a school business, school affiliation process', NULL, false, NULL, NULL, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;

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
