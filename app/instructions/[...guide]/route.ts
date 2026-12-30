import { createIntegrationInstructionsResponse } from "@/lib/integration-instructions";

/** Serves `<page>/llms.txt` and `<page>/llm.txt`, through the rewrites in next.config.ts. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ guide: string[] }> },
): Promise<Response> {
  return createIntegrationInstructionsResponse((await params).guide, request);
}
