import { imageFor } from "./images.js";

// Shown in this order. `image` is a file name in ./images/certifications, without its extension.
// `url` is optional: the public verification page.
export const certifications = [
  {
    title: "Pemrograman Go-Lang: Pemula sampai Mahir",
    publisher: "Udemy - PZN",
    url: "https://www.udemy.com/certificate/UC-6b2e5ba9-c960-4274-989b-15a7cca06cb9/",
    image: "golang-pzn",
  },
  {
    title: "Data Scientist with Python Track",
    publisher: "Datacamp",
    url: "https://www.datacamp.com/statement-of-accomplishment/track/21f8c3947ba5d6b92ee46ceb92a8aef3bc7155f2",
    image: "datacamp-data-scientist",
  },
  {
    title: "Python Programmer Track",
    publisher: "Datacamp",
    url: "https://www.datacamp.com/statement-of-accomplishment/track/9b6b0c40fa73c078778888ed011223df258a0d40",
    image: "datacamp-python-programmer",
  },
  { title: "National Huawei ICT as Participant", publisher: "Huawei", image: "huawei-ict" },
  {
    title: "Machine Learning Foundations: A Case Study Approach",
    publisher: "University of Washington - Coursera",
    image: "coursera-ml-foundations",
  },
  {
    title: "Operating Systems and You: Becoming a Power User",
    publisher: "Google - Coursera",
    image: "coursera-operating-systems",
  },
  { title: "Machine Learning Pemula", publisher: "Dicoding", image: "dicoding-machine-learning" },
  { title: "Augmented Reality using Spark AR", publisher: "Dicoding", image: "dicoding-augmented-reality" },
].map((certification) => ({
  ...certification,
  image: imageFor(`certifications/${certification.image}`),
}));
