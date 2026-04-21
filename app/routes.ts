import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/todos/route.tsx"),
  route("api/tags", "routes/api/tags.ts"),
] satisfies RouteConfig;
