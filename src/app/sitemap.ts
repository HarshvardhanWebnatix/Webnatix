import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/constants";
import crawledData from "@/data/webnatix-crawled-data.json";
import { INNER_PAGES_DATA } from "@/data/inner-pages";

const STATIC_ROUTES = [
  { path: "", priority: 1.0, changeFrequency: "weekly" as const },
  { path: "/about", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/services", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/work", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/industries", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/technologies", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/process", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/resources", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/careers", priority: 0.8, changeFrequency: "weekly" as const },
  { path: "/contact", priority: 0.95, changeFrequency: "monthly" as const },
  { path: "/privacy", priority: 0.4, changeFrequency: "yearly" as const },
  { path: "/terms", priority: 0.4, changeFrequency: "yearly" as const },
];

const SERVICE_SLUGS = [
  "full-stack-development",
  "website-development",
  "mobile-app-development",
  "ecommerce-development",
  "game-development",
  "api-development",
  "custom-software-integration",
  "crm-solutions",
  "cloud-solutions",
  "ai-machine-learning",
  "salesforce-solutions",
  "hubspot-solutions",
  "zoho-solutions",
  "search-engine-optimization",
  "social-media-marketing",
  "pay-per-click",
  "performance-optimization",
  "data-strategy",
  "data-processing",
  "data-governance",
  "data-storage",
  "data-analytics",
  "cloud-data-migration",
  "custom-ai",
  "ai-consulting",
  "ai-business-intelligence",
  "llm-solutions",
  "ai-customer-experience",
  "agentic-ai",
  "blockchain-development",
];

const TECH_SLUGS = [
  "ios",
  "android",
  "react-native",
  "flutter",
  "python",
  "mern",
  "java",
  "laravel",
  "nextjs",
  "shopify",
  "wordpress",
  "hubspot-cms",
  "salesforce",
  "zoho",
  "node",
  "php",
  "aws",
  "azure",
];

const RESOURCE_SLUGS = ["blog", "news", "guides", "insights", "whitepapers"];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.url;
  const lastModified = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const serviceSet = new Set([
    ...SERVICE_SLUGS,
    ...Object.keys(crawledData),
  ]);

  const serviceEntries: MetadataRoute.Sitemap = Array.from(serviceSet).map((slug) => ({
    url: `${baseUrl}/services/${slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const industryEntries: MetadataRoute.Sitemap = Object.keys(INNER_PAGES_DATA).map((slug) => ({
    url: `${baseUrl}/industries/${slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const techEntries: MetadataRoute.Sitemap = TECH_SLUGS.map((slug) => ({
    url: `${baseUrl}/technologies/${slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const resourceEntries: MetadataRoute.Sitemap = RESOURCE_SLUGS.map((slug) => ({
    url: `${baseUrl}/resources/${slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [
    ...staticEntries,
    ...serviceEntries,
    ...industryEntries,
    ...techEntries,
    ...resourceEntries,
  ];
}
