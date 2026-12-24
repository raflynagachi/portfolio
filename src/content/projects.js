import { imageFor } from "./images.js";

// The groups on the project page, in order. Every project's `area` must be one of these ids.
export const projectAreas = [
  { id: "go", name: "Go backends" },
  { id: "image", name: "Image processing" },
  { id: "web", name: "Web apps" },
  { id: "play", name: "Games and hardware" },
];

// Shown in this order within their area. `image` is a file name in ./images/projects, without its extension.
export const projects = [
  {
    title: "Kopi Santai Backend",
    description:
      "RESTful food-ordering API with JWT authentication, coupons, delivery, a quiz game, order and payment processing, promotions, customer reviews and user administration.",
    stack: ["Go", "Gin", "GORM", "PostgreSQL"],
    url: "https://github.com/raflynagachi/kopi-santai-backend",
    area: "go",
    image: "kopi-santai",
  },
  {
    title: "GoFund Crowdfunding Website",
    description:
      "Crowdfunding web app where users create, fund and monitor campaigns, with an admin dashboard.",
    stack: ["Go", "Gin", "GORM", "NuxtJS"],
    url: "https://github.com/raflynagachi/crowdfunding-web",
    area: "go",
    image: "go-fund",
  },
  {
    title: "Image Steganography using DCT and Deflate",
    description:
      "Hides messages in digital images using DCT steganography, with Deflate compression applied to the message.",
    stack: ["Python"],
    url: "https://github.com/raflynagachi/TA-code",
    area: "image",
    image: "image-steganography",
  },
  {
    title: "Image Editor",
    description:
      "Desktop image editor with zoom, rotation, translation, grayscale and binary operations.",
    stack: ["Python", "Tkinter", "Pillow"],
    url: "https://github.com/raflynagachi/Belajar-Python/tree/Main/Tugas-kuliah/image-editor",
    area: "image",
    image: "image-editor",
  },
  {
    title: "Fruit Classification using K-Nearest Neighbor",
    description:
      "Desktop app that predicts one of five fruits (apple, orange, mango, salak, tomato) from color and shape features.",
    stack: ["MATLAB"],
    url: "https://github.com/raflynagachi/fruit-classification-knn",
    area: "image",
    image: "fruit-classification",
  },
  {
    title: "Watermark Maker",
    description:
      "Web app that puts custom watermark text over an uploaded image, to help prevent misuse of ID cards and signatures.",
    stack: ["Python", "Streamlit"],
    url: "https://share.streamlit.io/raflynagachi/wm-maker/main",
    area: "image",
    image: "wm-maker",
  },
  {
    title: "Analysis of Covid ICU & Isolation Patients in Jakarta",
    description:
      "Predicts the number of ICU and isolation patients and beds during the Covid pandemic for a chosen date.",
    stack: ["Python", "Streamlit", "statsmodels"],
    url: "https://share.streamlit.io/raflynagachi/spada-pasien-isolasi",
    area: "web",
    image: "spada-dikti",
  },
  {
    title: "Laracamp",
    description:
      "Bootcamp website with Google sign-in, Midtrans checkout, email, and user and admin dashboards.",
    stack: ["Laravel"],
    url: "https://github.com/raflynagachi/bootcamp-web",
    area: "web",
    image: "laracamp",
  },
  {
    title: "Freegram",
    description: "Instagram clone where users publish posts, interact with them and edit their profile.",
    stack: ["Laravel", "MySQL"],
    url: "https://github.com/raflynagachi/freegram",
    area: "web",
    image: "freegram",
  },
  {
    title: "Kriptos Grafos",
    description:
      "Encrypts and decrypts text with a modified cipher combining substitution and transposition, tested with frequency analysis and Kasiski examination.",
    stack: ["React", "Flask"],
    url: "https://afifhibatullahh.github.io/kripto-reactjs/",
    area: "web",
    image: "kriptos-grafos",
  },
  {
    title: "Am I Alone at The End of The World?",
    description:
      "2D platformer with three stages of rising difficulty: find the collectables and avoid enemy attacks.",
    stack: ["Godot"],
    url: "https://github.com/raflynagachi/amiotw",
    area: "play",
    image: "amiotw",
  },
  {
    title: "Smart Parking System",
    description:
      "IoT project that opens and closes the gate automatically and shows free parking slots on a website.",
    stack: ["Arduino", "Adafruit Web Server"],
    url: "https://github.com/raflynagachi/Smart-Parking-System",
    area: "play",
    image: "parking-system",
  },
].map((project) => ({ ...project, image: imageFor(`projects/${project.image}`) }));
