import "@fastify/jwt";

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: {
      sub: string;
      username: string;
      role: string;
      kind?: "portal" | "legacy_admin";
    };
    user: {
      sub: string;
      username: string;
      role: string;
      kind?: "portal" | "legacy_admin";
    };
  }
}
