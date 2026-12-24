const seatLocking =
  "Engineered a distributed seat-locking system on Redis that prevents race conditions across simultaneous bookings. It processes up to 1k RPS in production.";

// Newest first. Facts come from the CV; keep the two in step.
// `id` is the anchor on the about page; `summary` is the one line the home page shows.
export const experience = [
  {
    id: "tablelink",
    company: "TableLink",
    role: "Backend Engineer",
    period: "Aug 2024 - Now",
    summary: "Seat locking, dynamic pricing and the full reservation lifecycle.",
    highlights: [
      seatLocking,
      "Designed and built the dynamic pricing engine and the full reservation lifecycle (create, modify, cancel, confirm), integrated with the Xendit payment gateway.",
      "Built the CRM integration with Qontak and Cekat to automate customer communication across the reservation pipeline.",
      "Optimized PostgreSQL queries and indexes, improving response times on critical APIs under production load.",
      "Designed gRPC interfaces between internal microservices and added distributed tracing with OpenTelemetry.",
    ],
  },
  {
    id: "goto",
    company: "GoTo Group",
    role: "Software Engineer",
    period: "Aug 2023 - May 2024",
    summary: "Internal backend systems for finance, compliance and media intelligence.",
    highlights: [
      "Developed internal backend systems for finance, compliance and media intelligence in Go and Python.",
      "Implemented CI/CD pipelines with GitHub Actions and Jenkins, and production monitoring with New Relic.",
      "Worked with the Data Science team to bring ML-based data pipelines into production services.",
      "Used BigQuery for analytics, NSQ for async messaging and Elasticsearch to index and search articles from the news crawler.",
    ],
  },
  {
    id: "sea-labs",
    company: "SEA Labs Indonesia",
    role: "Junior Engineer",
    period: "Jun 2022 - Dec 2022",
    summary: "A coins management service in Go for the Games team's codebase.",
    highlights: [
      "Completed the 6-month Digitalent engineering program, contributing to the Games team's production codebase (coins management) in the final 1-2 months.",
      "Built a coins management service in Go with REST and gRPC interfaces, deployed with Docker and Jenkins.",
      "Implemented Kafka event streaming for asynchronous processing, with Redis for caching and MySQL for persistence.",
      "Practised test-driven development, with Swagger documentation and JWT authentication throughout.",
    ],
  },
];

// The piece of work the home page leads with.
export const featuredWork = { title: "Seat locking at TableLink", description: seatLocking };

export const education = [
  {
    school: "Institut Teknologi Sumatera (ITERA)",
    degree: "Bachelor of Informatics Engineering",
    period: "Aug 2018 - Jul 2023",
    result: "GPA 3.87 / 4.0",
    activities: ["Laboratory Assistant", "Internet of Things Club", "ITERA Robotics Unit"],
  },
];
