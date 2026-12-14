import { describe, it, expect } from "vitest";
import { PROJECT_NAME } from "@shared/index";

describe("Setup progetto", () => {
  it("risolve correttamente gli alias @shared", () => {
    expect(PROJECT_NAME).toBe("Porto Cenere");
  });
});