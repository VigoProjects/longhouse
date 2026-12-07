/**
 * /llms.txt — a plain-text summary of the business for AI assistants and answer engines
 * (see https://llmstxt.org). Built from site.yaml, the homepage and the projects, so it stays in sync.
 */
import type { APIRoute } from "astro";
import { getCollection, getEntry } from "astro:content";
import { site } from "../lib/site";

const base = "https://www.conservationbuilder.com";

export const GET: APIRoute = async () => {
  const home = (await getEntry("pages", "home"))!;
  const blocks = home.data.blocks;
  const services = blocks.find((b) => b.type === "services");
  const about = blocks.find((b) => b.type === "prose" && b.id === "about");
  const faq = blocks.find((b) => b.type === "faq");
  const projects = (await getCollection("projects")).sort((a, b) => a.data.order - b.data.order);
  const a = site.address;

  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.tagline}`,
    "",
    `${site.name} is a family-run conservation and period property building firm based at ${a.street}, ${a.locality}, ${a.region} ${a.postcode}, working across ${site.areaServed.join(", ")}.`,
    "",
    "## Contact",
    `- Telephone: ${site.phone}`,
    `- Email: ${site.email}`,
    `- Enquiry form and free site visit: ${base}/contact`,
    "",
  ];
  if (about && about.type === "prose") lines.push("## About", about.body.trim(), "");
  if (services && services.type === "services") {
    lines.push("## Services");
    for (const s of services.items) lines.push(`- ${s.title}: ${s.items.join("; ")}`);
    lines.push("");
  }
  if (site.knowsAbout?.length) lines.push("## Specialisms", ...site.knowsAbout.map((k) => `- ${k}`), "");
  if (projects.length) {
    lines.push("## Recent projects");
    for (const p of projects) {
      const url = p.data.page ? ` (${base}/projects/${p.id})` : "";
      lines.push(`- ${p.data.title}${p.data.location ? `, ${p.data.location}` : ""}${p.data.summary ? `: ${p.data.summary}` : ""}${url}`);
    }
    lines.push("");
  }
  if (faq && faq.type === "faq") {
    lines.push("## Frequently asked questions");
    for (const i of faq.items) lines.push(`### ${i.question}`, i.answer.trim(), "");
  }
  lines.push("## Pages", `- Home: ${base}/`, `- Projects: ${base}/projects`, `- Contact: ${base}/contact`, "");

  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
