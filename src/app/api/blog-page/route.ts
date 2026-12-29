import { createPageRouteHandlers } from "@/lib/page-route-factory";

// Sections of the /blog list page (hero heading); the posts come from /api/blog-posts
const { GET, PUT } = createPageRouteHandlers("blog", "Blog");
export { GET, PUT };
