import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";

import typeDefs from "./schema.js";
import resolvers from "./resolvers.js";

const app = express();

// Hovedroute til tjek
app.get("/", (_request, response) => {
  response.type("text").send("Countries GraphQL server is running. Open /graphql");
});

// GraphQL-server
const server = new ApolloServer({
  typeDefs,
  resolvers,
});

await server.start();

app.use(
  "/graphql",
  cors(),
  express.json(),
  expressMiddleware(server)
);

app.listen(4000, () => {
  console.log("Server running at http://localhost:4000/graphql");
});