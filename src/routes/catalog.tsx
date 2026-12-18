import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/catalog")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Collection — Roge Print Studio" },
      { name: "description", content: "Browse the Roge collection." },
    ],
  }),
});