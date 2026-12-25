import { endpoints, fields } from "@/lib/endpoints";
import { markets } from "@/lib/markets";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const paths = Object.fromEntries(endpoints.map((ep) => [ep.path, {
    get: {
      operationId: ep.id, summary: ep.title, description: ep.text,
      parameters: ep.params.map((p) => ({
        name: p.name, in: p.name === "cc" ? "path" : "query", required: Boolean(p.required), description: p.note,
        schema: p.name === "cc" ? { type: "string", enum: markets.map((m) => m.cc) }
          : p.name === "page" ? { type: "integer", minimum: 1, default: 1 }
          : p.name === "limit" ? { type: "integer", minimum: 1, maximum: 50, default: 20 }
          : p.options ? { type: "string", enum: p.options.filter(Boolean) } : { type: "string" },
      })),
      responses: {
        200: { description: "OK", content: { "application/json": { schema: ep.id.endsWith("cars") ? { $ref: "#/components/schemas/CarsResponse" } : ep.id === "listing" ? { $ref: "#/components/schemas/Car" } : { type: "object" } } } },
        ...Object.fromEntries([400, 401, 403, 404, 429, 503].map((s) => [s, { $ref: "#/components/responses/Error" }])),
      },
    },
  }]));
  return Response.json({
    openapi: "3.1.0",
    info: { title: site.brand, version: "1.0.0", contact: { name: site.creator, url: site.portfolio, email: site.email } },
    servers: [{ url: `${site.url}/v1` }],
    security: [{ apiKey: [] }, {}],
    paths,
    components: {
      securitySchemes: { apiKey: { type: "apiKey", in: "header", name: "x-api-key" } },
      responses: { Error: { description: "Error", content: { "application/json": { schema: { type: "object", properties: { error: { type: "object", properties: { code: { type: "string" }, message: { type: "string" } } } } } } } } },
      schemas: {
        Car: { type: "object", required: fields.map(([n]) => n), properties: Object.fromEntries(fields.map(([n, type, description]) => [n, { type, description }])) },
        CarsResponse: {
          type: "object",
          properties: {
            cc: { type: "string" }, market: { type: "string" }, source: { type: "string" },
            mode: { type: "string", enum: ["live", "cached", "none"], description: "none means that the market is not connected yet and has no rows" }, live: { type: "boolean" }, total: { type: "integer" },
            pages: { type: "integer" }, page: { type: "integer" }, fetchedAt: { type: "string", format: "date-time" },
            rows: { type: "array", items: { $ref: "#/components/schemas/Car" } },
          },
        },
      },
    },
  });
}
