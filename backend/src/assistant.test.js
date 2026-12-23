import { describe, expect, it } from "vitest";
import handler from "./assistant.js";

function responseRecorder() {
  return {
    statusCode:200, headers:{}, body:null,
    setHeader(name, value) { this.headers[name] = value; return this; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; }
  };
}

describe("standalone assistant request validation", () => {
  it("requires a supported mode and question before streaming", async () => {
    const req = { method:"POST", body:{ mode:"unknown", question:"Help" } };
    const res = responseRecorder();
    await handler(req, res);
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/choose ask ella/i);
  });

  it("rejects an empty question for emergency mode", async () => {
    const req = { method:"POST", body:{ mode:"emergency", question:" " } };
    const res = responseRecorder();
    await handler(req, res);
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/enter a question/i);
  });
});
