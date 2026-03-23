import { describe, expect, it } from "vitest";
import { supabase } from "./supabase";

describe("supabase client", () => {
  it("exports a supabase client instance", () => {
    expect(supabase).toBeDefined();
  });

  it("client has auth property", () => {
    expect(supabase.auth).toBeDefined();
  });

  it("client has from method for database queries", () => {
    expect(typeof supabase.from).toBe("function");
  });
});
