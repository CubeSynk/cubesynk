import { readFileSync, writeFileSync } from "node:fs";
import { toJsonSchema } from "@valibot/to-json-schema";
import { describe, expect, it } from "vitest";
import { DocumentSchema, SCHEMA_URL } from "../src/model.js";

const file = new URL("../schema/v1.json", import.meta.url);

function generate(): string {
  const schema = {
    ...toJsonSchema(DocumentSchema, { errorMode: "ignore", target: "draft-2020-12" }),
    $id: SCHEMA_URL,
    title: "CubeSynk document, format v1",
  };
  return `${JSON.stringify(schema, null, 2)}\n`;
}

describe("JSON Schema", () => {
  it("matches the checked-in schema/v1.json (run `pnpm schema` to update)", () => {
    const generated = generate();
    if (process.env.UPDATE_SCHEMA) writeFileSync(file, generated);
    expect(readFileSync(file, "utf8")).toBe(generated);
  });
});
