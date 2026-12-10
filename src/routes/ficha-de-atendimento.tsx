import { createFileRoute, redirect } from "@tanstack/react-router";

// The intake sheet was removed: contact is direct. The old address stays reachable and leads to the contact section.
export const Route = createFileRoute("/ficha-de-atendimento")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "contato", statusCode: 301 });
  },
});
