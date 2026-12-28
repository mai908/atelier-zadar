import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { business, company, pages, siteUrl } from "../lib/business.mjs";
import { atelierPhotos, portfolioProjects } from "../lib/portfolio.mjs";
import { projectSeo } from "../lib/project-seo.mjs";
import { generalFaq, services } from "../lib/services.mjs";
import { faqNode, jsonLd, serviceNode, siteGraph, webPage } from "../lib/structured-data.mjs";

const slugs = new Set(services.map(({ slug }) => slug));
const projects = new Set(portfolioProjects.map(({ slug }) => slug));
const photos = new Set([
  ...portfolioProjects.flatMap(({ slug, photos: list }) => list.map(({ file }) => `${slug}/${file}`)),
  ...atelierPhotos.map(({ file }) => `atelier/${file}`),
]);

test("every service points to real photographs, projects and services", () => {
  assert.equal(slugs.size, services.length);
  for (const service of services) {
    for (const photo of service.photos) assert.ok(photos.has(photo), photo);
    for (const project of service.projects) assert.ok(projects.has(project), project);
    for (const related of service.related) assert.ok(slugs.has(related) && related !== service.slug, related);
  }
});

test("every project has its own search text and valid services", () => {
  assert.deepEqual(Object.keys(projectSeo).sort(), [...projects].sort());
  for (const { services: list } of Object.values(projectSeo)) for (const slug of list) assert.ok(slugs.has(slug), slug);
});

test("titles and descriptions are unique and fit search results", () => {
  const texts = [
    ...services.map(({ seoTitle, seoDescription }) => [seoTitle, seoDescription]),
    ...Object.values(projectSeo).map(({ title, description }) => [title, description]),
  ];
  assert.equal(new Set(texts.map(([title]) => title)).size, texts.length);
  assert.equal(new Set(texts.map(([, description]) => description)).size, texts.length);
  for (const [title, description] of texts) {
    assert.ok(title.length <= 55, `${title.length} ${title}`);
    assert.ok(description.length >= 110 && description.length <= 165, `${description.length} ${description}`);
  }
});

test("questions are never repeated from one page to another", () => {
  const questions = [...generalFaq, ...services.flatMap(({ faq }) => faq)].map(([question]) => question);
  assert.equal(new Set(questions).size, questions.length);
});

test("structured data never claims reviews, ratings, prices, hours or certifications", () => {
  const nodes = [...siteGraph(), ...services.flatMap((service) => [serviceNode(service), faqNode("/", service.faq)])];
  assert.doesNotMatch(JSON.stringify(nodes), /"(aggregateRating|review|price|priceRange|openingHours\w*|award|hasCredential|numberOfEmployees|foundingDate)"/);
  assert.doesNotMatch(JSON.stringify([services, generalFaq]), /certifié|labellisé|garantie décennale|n° ?1|meilleur|leader|\d ?€/i);
});

test("services never mention what the workshop has not confirmed", () => {
  assert.doesNotMatch(JSON.stringify([services, generalFaq, projectSeo]), /dressing|vestiaire|architecte|décorateur|hôtel/i);
});

test("the business is one entity, reachable by its identifier", () => {
  const [entity] = siteGraph();
  assert.deepEqual([entity.legalName, entity.identifier.value], [company.legalName, company.siren]);
  assert.equal(company.siret.slice(0, 9), company.siren);
  assert.equal(entity.address.postalCode, business.postalCode);
  const [page, trail] = webPage({ path: "/services", name: "n", description: "d", crumbs: [["/services", "Services"]] });
  assert.equal(page.about["@id"], entity["@id"]);
  assert.equal(page.breadcrumb["@id"], trail["@id"]);
  assert.deepEqual(trail.itemListElement.map(({ item }) => item), [siteUrl, `${siteUrl}/services`]);
  assert.ok(!jsonLd([{ name: "</script>" }]).includes("</script>"));
});

test("services offered are named on every page", () => {
  const [entity] = siteGraph();
  assert.deepEqual(entity.makesOffer.map(({ itemOffered }) => itemOffered.name), services.map(({ name }) => name));
});

test("content dates are real past dates", () => {
  for (const { path, updated } of pages) assert.ok(updated <= new Date().toISOString().slice(0, 10) && !Number.isNaN(Date.parse(updated)), path);
});

test("the IndexNow key file matches the script", () => {
  const [file] = readdirSync("public").filter((name) => /^[0-9a-f]{32}\.txt$/.test(name));
  assert.equal(readFileSync(`public/${file}`, "utf8").trim(), file.slice(0, 32));
  assert.ok(readFileSync("scripts/indexnow.mjs", "utf8").includes(file.slice(0, 32)));
  assert.ok(!existsSync("public/llms.txt"));
});

test("the Google Search Console file stays in place, unchanged", () => {
  const file = "google99abe6c98e39e56e.html";
  assert.equal(readFileSync(`public/${file}`, "utf8"), `google-site-verification: ${file}`);
});
