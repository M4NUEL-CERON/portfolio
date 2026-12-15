// Facts about me and where to find me. Shared by every section and both languages.
export const LINKEDIN = "https://www.linkedin.com/in/manuel-cer%C3%B3n-564b52304/";
export const GITHUB = "https://github.com/M4NUEL-CERON";
export const EMAIL = "juanmanuelceronfernandez123@gmail.com";
export const SITE = "https://manuelceron.vercel.app";
export const SOURCE = "https://github.com/M4NUEL-CERON/portfolio";
export const CV = { en: "/files/CV_Manuel_EN.pdf", es: "/files/CV_Manuel_ES.pdf" } as const;

/** The stops on the hero's tech line, in riding order. */
export const STACK = ["Java", "Spring Boot", "Node.js", "Kafka", "Redis", "PostgreSQL", "React", "Angular", "TypeScript", "Next.js", "AWS", "Docker"];

/** Everything I work with, by group: [name, icon file in public/icons/ or null when there is no logo]. Group labels live in copy.ts. */
export const SKILLS: { group: "languages" | "backend" | "frontend" | "data" | "cloud" | "quality" | "work"; items: [string, string | null][] }[] = [
  { group: "languages", items: [["Java", "java"], ["TypeScript", "typescript"], ["JavaScript", "javascript"], ["Python", "python"], ["SQL", null]] },
  { group: "backend", items: [["Spring Boot", "springboot"], ["Spring Security", "springsecurity"], ["JPA / Hibernate", "hibernate"], ["Node.js", "nodedotjs"],
    ["Express", "express"], ["NestJS", "nestjs"], ["AdonisJS", "adonisjs"], ["REST APIs", null], ["WebSockets (STOMP)", null], ["JWT", "jsonwebtokens"],
    ["Maven", "apachemaven"], ["Gradle", "gradle"]] },
  { group: "frontend", items: [["React", "react"], ["Next.js", "nextdotjs"], ["Angular", "angular"], ["Tailwind CSS", "tailwindcss"], ["Vite", "vite"],
    ["HTML", "html5"], ["CSS", "css"]] },
  { group: "data", items: [["PostgreSQL", "postgresql"], ["MySQL", "mysql"], ["MongoDB", "mongodb"], ["Redis", "redis"], ["Apache Kafka", "apachekafka"],
    ["Google Pub/Sub", "googlepubsub"], ["SQLite", "sqlite"], ["H2", null], ["Flyway", "flyway"]] },
  { group: "cloud", items: [["AWS (Lambda, Bedrock, S3)", "aws"], ["Docker", "docker"], ["GitHub Actions", "githubactions"], ["Vercel", "vercel"],
    ["Render", "render"], ["Linux", "linux"], ["Git", "git"], ["GitHub", "github"]] },
  { group: "quality", items: [["JUnit 5", "junit5"], ["Mockito", null], ["Testcontainers", null], ["Vitest", "vitest"], ["node:test", null],
    ["Micrometer", null], ["Prometheus", "prometheus"], ["Grafana", "grafana"]] },
  { group: "work", items: [["Scrum", null], ["ClickUp", "clickup"], ["Google Workspace", null]] },
];
