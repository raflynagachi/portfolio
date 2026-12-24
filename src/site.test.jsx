import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeAll, expect, test, vi } from "vitest";
import App from "./App.jsx";
import { certifications } from "./content/certifications.js";
import { experience } from "./content/experience.js";
import { imageFor } from "./content/images.js";
import { projects } from "./content/projects.js";
import { pages, renderPage } from "./entry-server.jsx";
import { routes } from "./routes.js";

beforeAll(() => {
  window.scrollTo = vi.fn(); // jsdom has no layout
});
afterEach(cleanup);

const visit = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

const hrefs = () => screen.getAllByRole("link").map((link) => link.getAttribute("href"));

test.each(routes)("$path has one h1, its own title and is in the navigation", ({ path, title }) => {
  visit(path);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(document.title).toBe(title);
  expect(hrefs()).toContain(path);
});

test("the project page links to every project", () => {
  visit("/project");
  expect(hrefs()).toEqual(expect.arrayContaining(projects.map(({ url }) => url)));
});

test("the certification page shows every certificate", () => {
  visit("/certification");
  const text = document.body.textContent;
  for (const { title } of certifications) expect(text).toContain(title);
});

test("the about page shows every job", () => {
  visit("/about");
  const text = document.body.textContent;
  for (const { company } of experience) expect(text).toContain(company);
});

test("an unknown path shows the not-found page", () => {
  visit("/nope");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/not found/i);
});

test("a missing image fails loudly instead of rendering a broken picture", () => {
  expect(() => imageFor("projects/nope")).toThrow(/No image/);
});

test("every page prerenders to its own file with its own head", () => {
  expect(new Set(pages.map(({ file }) => file)).size).toBe(routes.length + 1);
  for (const { path, title } of routes) {
    const { head, html } = renderPage(path);
    expect(head).toContain(`<title>${title}</title>`);
    expect(html).toContain("<h1");
  }
  expect(renderPage("/404").head).toContain("noindex");
});
