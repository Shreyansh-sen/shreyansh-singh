import { about, allSkills, blog, contact, education, experience, projects, site } from "@/content/site";
import type { Post } from "@/lib/blog";

/**
 * Structured data (schema.org) so search engines and AI assistants understand
 * who this page is about: a ProfilePage whose main entity is a Person, plus the
 * blog posts and projects. Validate at https://search.google.com/test/rich-results
 */
export default function JsonLd({ posts, modified }: { posts: Post[]; modified: string }) {
  const personId = `${site.url}/#person`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: `${site.name} — ${site.role}`,
        inLanguage: "en",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${site.url}/#profile`,
        url: site.url,
        name: `${site.name} — ${site.role}`,
        description: site.description,
        isPartOf: { "@id": `${site.url}/#website` },
        mainEntity: { "@id": personId },
        dateModified: modified,
      },
      {
        "@type": "Person",
        "@id": personId,
        name: site.name,
        givenName: site.givenName,
        familyName: site.familyName,
        alternateName: site.alternateNames,
        mainEntityOfPage: { "@id": `${site.url}/#profile` },
        nationality: { "@type": "Country", name: "India" },
        url: site.url,
        image: `${site.url}/og.png`,
        jobTitle: site.role,
        description: site.description,
        email: `mailto:${contact.email}`,
        worksFor: { "@type": "Organization", name: site.company },
        address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressRegion: "Karnataka", addressCountry: "IN" },
        knowsAbout: allSkills,
        alumniOf: { "@type": "CollegeOrUniversity", name: education.school, address: { "@type": "PostalAddress", addressLocality: education.location, addressCountry: "IN" } },
        sameAs: contact.links.map((l) => l.href),
        hasOccupation: experience.map((j) => ({
          "@type": "Role",
          roleName: j.role,
          startDate: j.start,
          ...(j.end ? { endDate: j.end } : {}),
          memberOf: { "@type": "Organization", name: j.company },
        })),
      },
      {
        "@type": "Blog",
        "@id": `https://${blog.host}/#blog`,
        name: blog.name,
        url: `https://${blog.host}`,
        author: { "@id": personId },
        blogPost: posts.map((p) => ({
          "@type": "BlogPosting",
          headline: p.title,
          description: p.description,
          url: p.url,
          datePublished: p.date,
          keywords: p.tags.join(", "),
          author: { "@id": personId },
        })),
      },
      {
        "@type": "ItemList",
        name: `Projects by ${site.name}`,
        itemListElement: projects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "SoftwareSourceCode",
            name: p.name,
            description: p.description,
            programmingLanguage: p.tech,
            ...(p.github ? { codeRepository: p.github } : {}),
            author: { "@id": personId },
          },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      // escape "<" so content can never break out of the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
