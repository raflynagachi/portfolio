import { imageFor } from "./images.js";

// Shown in this order. `image` is a file name in ./images/projects, without its extension.
// `id` ties a project to its thumbs up, so it never changes, even when the title does.
// `imageAlt` describes a picture that is not a screenshot.
// `repo` is the GitHub page; a project without a public one has a `status` instead. `preview` is optional, a version people can open and use.
// `link` is any other place to see it, with its own label. `post` is the file name of a blog post about it.
// `onHome` puts a project on the home page too.
export const projects = [
  {
    id: "kopi-santai",
    title: "Kopi Santai",
    description: "The API behind a food-ordering app, with coupons and a quiz game.",
    stack: ["Go", "PostgreSQL"],
    repo: "https://github.com/raflynagachi/kopi-santai-backend",
    image: "kopi-santai",
    onHome: true,
  },
  {
    id: "gofund",
    title: "GoFund",
    description: "Start a campaign, or chip in to someone else's.",
    stack: ["Go", "NuxtJS"],
    repo: "https://github.com/raflynagachi/crowdfunding-web",
    image: "go-fund",
    onHome: true,
  },
  {
    id: "akasaipintor",
    title: "akasaipintor",
    description: "An explainer channel in Indonesian. AI agents help me write and animate it.",
    stack: ["three.js", "Claude"],
    link: { label: "TikTok", url: "https://www.tiktok.com/@akasaipintor" },
    post: "ai-explainer-videos",
    image: "akasaipintor",
    imageAlt: "Three frames from an akasaipintor video about the N250, a plane built in Bandung",
    onHome: true,
  },
  {
    id: "akar",
    title: "AKAR",
    description: "An Android app for keeping your family tree. It tells each person's story, and works out who inherits under Islamic law. It all stays on your phone, unless you share it with a relative.",
    stack: ["Kotlin", "Android"],
    status: "Still testing it, not out yet. The code is private.",
    image: "akar",
    imageAlt: "Three AKAR screens: a family tree, a person's life story, and how an inheritance is shared",
  },
  {
    id: "smart-parking",
    title: "Smart Parking",
    description: "A cardboard car park with a gate that opens by itself.",
    stack: ["Arduino"],
    repo: "https://github.com/raflynagachi/Smart-Parking-System",
    image: "parking-system",
  },
  {
    id: "amiotw",
    title: "Am I Alone at the End of the World?",
    description: "A small 2D platformer. Three stages, each one meaner than the last.",
    stack: ["Godot"],
    repo: "https://github.com/raflynagachi/amiotw",
    image: "amiotw",
  },
  {
    id: "image-steganography",
    title: "Image Steganography",
    description: "Hides a secret message inside an ordinary picture.",
    stack: ["Python"],
    repo: "https://github.com/raflynagachi/TA-code",
    image: "image-steganography",
  },
].map((project) => ({ ...project, image: imageFor(`projects/${project.image}`) }));
