import assert from "node:assert/strict";
import test from "node:test";
import { studioAccess } from "../lib/studio-auth.mjs";

const password = "mot-de-passe-de-test-éà:1";
const env = { NODE_ENV: "production", ZADAR_STUDIO_PASSWORD: password };
const basic = (user, secret) =>
  new Headers({ authorization: `Basic ${Buffer.from(`${user}:${secret}`).toString("base64")}` });

test("the studio stays closed in production without a strong password", () => {
  const production = { NODE_ENV: "production" };
  assert.equal(studioAccess(new Headers(), "GET", production), "unconfigured");
  assert.equal(studioAccess(basic("zadar", ""), "GET", production), "unconfigured");
  const weak = { ...production, ZADAR_STUDIO_PASSWORD: "court" };
  assert.equal(studioAccess(basic("zadar", "court"), "GET", weak), "unconfigured");
  assert.equal(studioAccess(new Headers(), "GET", { NODE_ENV: "development" }), "ok");
});

test("only the exact credentials open the studio", () => {
  assert.equal(studioAccess(basic("zadar", password), "GET", env), "ok");
  assert.equal(studioAccess(new Headers(), "GET", env), "denied");
  assert.equal(studioAccess(basic("zadar", `${password}x`), "GET", env), "denied");
  assert.equal(studioAccess(basic("admin", password), "GET", env), "denied");
  assert.equal(studioAccess(new Headers({ authorization: `Bearer ${password}` }), "GET", env), "denied");
  assert.equal(studioAccess(new Headers({ authorization: "Basic %%%" }), "GET", env), "denied");
});

test("another website cannot use a signed-in browser to write", () => {
  const headers = basic("zadar", password);
  headers.set("sec-fetch-site", "cross-site");
  assert.equal(studioAccess(headers, "POST", env), "cross-site");
  headers.set("sec-fetch-site", "same-origin");
  assert.equal(studioAccess(headers, "POST", env), "ok");
});
