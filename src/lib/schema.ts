/** JSON-LD structured data for Google and AI answer engines. Facts come from src/content/site.yaml
 *  and the services list on the homepage (src/content/pages/home.yaml). */
import { parse } from "yaml";
import homeRaw from "../content/pages/home.yaml?raw";
import { site, telHref } from "./site";

const base = "https://www.conservationbuilder.com";
export const orgId = `${base}/#business`;

type ServicesBlock = { type: "services"; items: { title: string; items: string[] }[] };
const services = (parse(homeRaw).blocks as { type: string }[]).find((b) => b.type === "services") as ServicesBlock | undefined;

const address = `${site.address.street}, ${site.address.locality} ${site.address.postcode}`;

export const business = () => ({
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  "@id": orgId,
  name: site.name,
  description: site.tagline,
  url: base,
  logo: `${base}/assets/logo-green.png`,
  image: [`${base}/assets/og-default.jpg`, `${base}/assets/family.webp`],
  email: site.email,
  telephone: telHref.replace("tel:", ""),
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    postalCode: site.address.postcode,
    addressCountry: site.address.country,
  },
  hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
  areaServed: site.areaServed.map((name) => ({ "@type": "Place", name })),
  ...(site.knowsAbout?.length && { knowsAbout: site.knowsAbout }),
  ...(site.sameAs?.length && { sameAs: site.sameAs }),
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "New project enquiries",
    telephone: telHref.replace("tel:", ""),
    email: site.email,
    url: `${base}/contact`,
    areaServed: "GB",
    availableLanguage: "en-GB",
  },
  ...(services && {
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Building services",
      itemListElement: services.items.map((stage) => ({
        "@type": "OfferCatalog",
        name: stage.title,
        itemListElement: stage.items.map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
      })),
    },
  }),
});

export const website = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${base}/#website`,
  url: base,
  name: site.name,
  publisher: { "@id": orgId },
  inLanguage: "en-GB",
});

export const breadcrumbs = (items: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"], ...items].map(([name, path], i) => ({
    "@type": "ListItem", position: i + 1, name, item: new URL(path, base).href,
  })),
});
