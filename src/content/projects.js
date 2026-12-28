import { imageFor } from "./images.js";

// Shown in this order. `image` is a file name in ./images/projects, without its extension.
// `imageAlt` describes a picture that is not a screenshot.
// `repo` is the GitHub page; a project without a public one has a `status` instead. `preview` is optional, a version people can open and use.
// `onHome` puts a project on the home page too.
export const projects = [
  {
    title: "Kopi Santai",
    description: "The API behind a food-ordering app, with coupons and a quiz game.",
    stack: ["Go", "PostgreSQL"],
    repo: "https://github.com/raflynagachi/kopi-santai-backend",
    image: "kopi-santai",
    onHome: true,
  },
  {
    title: "GoFund",
    description: "Start a campaign, or chip in to someone else's.",
    stack: ["Go", "NuxtJS"],
    repo: "https://github.com/raflynagachi/crowdfunding-web",
    image: "go-fund",
    onHome: true,
  },
  {
    title: "AKAR",
    description: "A private family tree for Muslim families in Indonesia. It works offline, and helps work out who inherits.",
    stack: ["Kotlin", "Android"],
    status: "Still testing it, not out yet.",
    image: "akar",
    imageAlt: "The AKAR logo, a tree with three leaves",
  },
  {
    title: "Smart Parking",
    description: "A cardboard car park with a gate that opens by itself.",
    stack: ["Arduino"],
    repo: "https://github.com/raflynagachi/Smart-Parking-System",
    image: "parking-system",
    onHome: true,
  },
  {
    title: "Am I Alone at the End of the World?",
    description: "A small 2D platformer. Three stages, each one meaner than the last.",
    stack: ["Godot"],
    repo: "https://github.com/raflynagachi/amiotw",
    image: "amiotw",
  },
  {
    title: "Image Steganography",
    description: "Hides a secret message inside an ordinary picture.",
    stack: ["Python"],
    repo: "https://github.com/raflynagachi/TA-code",
    image: "image-steganography",
  },
].map((project) => ({ ...project, image: imageFor(`projects/${project.image}`) }));
