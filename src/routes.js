import { profile } from "./content/profile.js";
import About from "./pages/About.jsx";
import Certifications from "./pages/Certifications.jsx";
import Home from "./pages/Home.jsx";
import Projects from "./pages/Projects.jsx";

// One entry per page. The router, the navigation, the <head> tags and the prerenderer all read this.
export const routes = [
  {
    path: "/",
    label: "Home",
    title: `${profile.shortName} | ${profile.role}`,
    description: profile.summary,
    Page: Home,
  },
  {
    path: "/about",
    label: "About",
    title: `About | ${profile.shortName}`,
    description: `Work experience, education and skills of ${profile.name}, ${profile.role} in ${profile.location}.`,
    Page: About,
  },
  {
    path: "/project",
    label: "Projects",
    title: `Projects | ${profile.shortName}`,
    description: `Software projects by ${profile.name}: Go backends, web apps, image processing and more.`,
    Page: Projects,
  },
  {
    path: "/certification",
    label: "Certifications",
    title: `Certifications | ${profile.shortName}`,
    description: `Certifications ${profile.name} has completed in Go, Python, data science and machine learning.`,
    Page: Certifications,
  },
];

export const notFound = {
  title: `Page not found | ${profile.shortName}`,
  description: profile.summary,
};

export const routeFor = (pathname) =>
  routes.find(({ path }) => path === (pathname.replace(/\/+$/, "") || "/")) ?? notFound;
