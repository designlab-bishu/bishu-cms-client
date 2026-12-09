// 운영 배포 판별 단위 테스트 — `npm test` (빌드 후 dist 를 시험한다)
import { test } from "node:test";
import assert from "node:assert/strict";
import { isLiveDeployment, isDevHost } from "../dist/lib/environment.js";

test("Vercel 운영만 운영으로 본다", () => {
  assert.equal(isLiveDeployment({ VERCEL_ENV: "production", NODE_ENV: "production" }), true);
  assert.equal(isLiveDeployment({ VERCEL_ENV: "preview", NODE_ENV: "production" }), false);
  assert.equal(isLiveDeployment({ VERCEL_ENV: "development", NODE_ENV: "development" }), false);
});

test("Vercel 밖은 NODE_ENV 로 본다", () => {
  assert.equal(isLiveDeployment({ NODE_ENV: "development" }), false);
  assert.equal(isLiveDeployment({ NODE_ENV: "production" }), true);
  assert.equal(isLiveDeployment({}), false);
});

test("BISHU_ANALYTICS 가 이긴다", () => {
  assert.equal(isLiveDeployment({ BISHU_ANALYTICS: "off", VERCEL_ENV: "production" }), false);
  assert.equal(isLiveDeployment({ BISHU_ANALYTICS: "ON", VERCEL_ENV: "preview" }), true);
  assert.equal(isLiveDeployment({ BISHU_ANALYTICS: "x", VERCEL_ENV: "preview" }), false);
});

test("개발 · 미리보기 호스트", () => {
  for (const h of ["localhost", "app.localhost", "127.0.0.1", "[::1]", "0.0.0.0", "192.168.0.5", "10.1.2.3", "172.20.0.1", "my-site-git-main.vercel.app", "mac.local", ""]) {
    assert.equal(isDevHost(h), true, h);
  }
  for (const h of ["www.example.com", "studio-bishu.com", "172.32.0.1", "8.8.8.8"]) {
    assert.equal(isDevHost(h), false, h);
  }
});
