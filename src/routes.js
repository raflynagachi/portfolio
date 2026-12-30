import { profile } from "./content/profile.js";
import { posts } from "./content/posts.js";
import { ui } from "./content/ui.js";
import About from "./pages/About.jsx";
import Blog from "./pages/Blog.jsx";
import Home from "./pages/Home.jsx";
import NotFound from "./pages/NotFound.jsx";
import Post from "./pages/Post.jsx";
import Projects from "./pages/Projects.jsx";
import SayHi from "./pages/SayHi.jsx";

// One entry per page; those with a label are in the navigation. The navigation, the <head> tags, the sitemap, llms.txt and the prerenderer all read this.
export const pages = [
  {
    path: "/",
    title: `${profile.shortName} (${profile.nickname}) | Backend Engineer, Go`,
    description: profile.summary,
    Page: Home,
  },
  {
    path: "/about",
    label: ui.about,
    title: `About ${profile.shortName}, Backend Engineer in ${profile.city}`,
    description: `A short note about ${profile.name}, a backend engineer in ${profile.city} who works with Go.`,
    Page: About,
  },
  {
    path: "/project",
    label: ui.projects,
    title: `Projects by ${profile.shortName}: Go Backends and More`,
    description: `Things ${profile.name} has made: Go backends, a cardboard car park, a platformer and more.`,
    Page: Projects,
  },
  // The blog opens to the public with its first finished post.
  ...(posts.length
    ? [
        {
          path: "/blog",
          label: ui.blog,
          title: `Blog | ${profile.shortName}`,
          description: `Notes by ${profile.name}, a backend engineer in ${profile.city}.`,
          Page: Blog,
        },
      ]
    : []),
  {
    path: "/say-hi",
    title: `Say hi | ${profile.shortName}`,
    description: `Send a message to ${profile.name}, a backend engineer in ${profile.city}.`,
    Page: SayHi,
  },
];

const notFound = {
  title: `${ui.notFound} | ${profile.shortName}`,
  description: profile.summary,
  Page: NotFound,
};

const postPages = posts.map((post) => ({
  path: `/blog/${post.slug}`,
  section: "/blog",
  title: `${post.title} | ${profile.shortName}`,
  description: post.description,
  Page: Post,
  post,
}));

/** Every public address: the pages and the blog posts. */
export const routes = [...pages, ...postPages];

export const routeFor = (url) => {
  const path = url.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/";
  return routes.find((route) => route.path === path) ?? notFound;
};
