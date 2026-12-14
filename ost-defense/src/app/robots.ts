import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/command", "/account", "/api", "/login", "/register", "/reset-password", "/verify-email", "/forgot-password"] }],
    sitemap: appUrl("/sitemap.xml"),
  };
}
