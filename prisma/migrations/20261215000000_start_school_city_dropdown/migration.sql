-- Header menu: "Start a School" becomes a dropdown (its items are the published
-- FranchiseCity pages, added by the website) and
-- "Contact Us" takes its place as the action button.

UPDATE "NavLink" SET "type" = 'Dropdown', "order" = 5, "updatedAt" = NOW()
WHERE "id" = 'nav-school-franchise';

UPDATE "NavLink" SET "type" = 'Action Button', "order" = 6, "updatedAt" = NOW()
WHERE "id" = 'nav-contact';
