import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { createAbuseProtection } from "../src/middleware/abuseProtection.js";

function response() {
  const res = new EventEmitter();
  res.statusCode = 200;
  res.headers = {};
  res.setHeader = (name, value) => { res.headers[name] = value; };
  res.status = code => { res.statusCode = code; return res; };
  res.json = body => { res.body = body; return res; };
  return res;
}

function request(ip, path = "/api/documents/analyze") {
  return { ip, originalUrl: path, url: path, socket: { remoteAddress: ip } };
}

function send(middleware, ip, path) {
  const res = response();
  let passed = false;
  middleware(request(ip, path), res, () => { passed = true; });
  return { res, passed };
}

test("allows ten user actions per rolling hour, then returns an app limit", () => {
  const originalNow = Date.now;
  let now = 1_900_000_000_000;
  Date.now = () => now;
  try {
    const middleware = createAbuseProtection();
    for (let i = 0; i < 10; i++) {
      const result = send(middleware, "198.51.100.10");
      assert.equal(result.passed, true);
      result.res.emit("finish");
      now += 5_000;
    }
    const blocked = send(middleware, "198.51.100.10");
    assert.equal(blocked.passed, false);
    assert.equal(blocked.res.statusCode, 429);
    assert.equal(blocked.res.body.code, "app_rate_limit");
    assert.ok(Number(blocked.res.headers["Retry-After"]) > 0);
  } finally {
    Date.now = originalNow;
  }
});

test("enforces the five-second gap between user actions", () => {
  const originalNow = Date.now;
  let now = 1_910_000_000_000;
  Date.now = () => now;
  try {
    const middleware = createAbuseProtection();
    const first = send(middleware, "198.51.100.11");
    assert.equal(first.passed, true);
    first.res.emit("finish");
    now += 1_000;
    const second = send(middleware, "198.51.100.11");
    assert.equal(second.passed, false);
    assert.equal(second.res.body.code, "app_cooldown");
    now += 4_000;
    const third = send(middleware, "198.51.100.11");
    assert.equal(third.passed, true);
    third.res.emit("finish");
  } finally {
    Date.now = originalNow;
  }
});

test("allows two active requests per IP and rejects a third", () => {
  const originalNow = Date.now;
  let now = 1_920_000_000_000;
  Date.now = () => now;
  try {
    const middleware = createAbuseProtection();
    const first = send(middleware, "198.51.100.12");
    now += 5_000;
    const second = send(middleware, "198.51.100.12");
    now += 5_000;
    const third = send(middleware, "198.51.100.12");
    assert.equal(first.passed, true);
    assert.equal(second.passed, true);
    assert.equal(third.passed, false);
    assert.equal(third.res.body.code, "app_concurrency_limit");
    first.res.emit("finish");
    second.res.emit("finish");
  } finally {
    Date.now = originalNow;
  }
});

test("caps simultaneous API work globally", () => {
  const middleware = createAbuseProtection();
  const first = send(middleware, "198.51.100.20");
  const second = send(middleware, "198.51.100.21");
  const third = send(middleware, "198.51.100.22");
  const fourth = send(middleware, "198.51.100.23");
  assert.equal([first, second, third].every(item => item.passed), true);
  assert.equal(fourth.passed, false);
  assert.equal(fourth.res.body.code, "app_busy");
  first.res.emit("finish");
  second.res.emit("finish");
  third.res.emit("finish");
});

test("keeps automatic legal verification in a separate hourly bucket", () => {
  const originalNow = Date.now;
  let now = 1_930_000_000_000;
  Date.now = () => now;
  try {
    const middleware = createAbuseProtection();
    for (let i = 0; i < 10; i++) {
      const action = send(middleware, "198.51.100.30");
      assert.equal(action.passed, true);
      action.res.emit("finish");
      const verify = send(middleware, "198.51.100.30", "/api/legal/verify");
      assert.equal(verify.passed, true);
      verify.res.emit("finish");
      now += 5_000;
    }
    const blockedAction = send(middleware, "198.51.100.30");
    const blockedVerify = send(middleware, "198.51.100.30", "/api/legal/verify");
    assert.equal(blockedAction.res.body.code, "app_rate_limit");
    assert.equal(blockedVerify.res.body.code, "app_rate_limit");
  } finally {
    Date.now = originalNow;
  }
});
