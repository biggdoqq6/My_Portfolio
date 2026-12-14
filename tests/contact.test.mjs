import assert from "node:assert/strict";
import { test } from "node:test";
import { createContactDraft, hasContactEmail } from "../src/lib/contact.ts";

const draft = {
  name: "A visitor",
  email: "visitor@example.com",
  message: "Hello!",
};

test("missing and placeholder recipients cannot create an email draft", () => {
  for (const recipient of [
    null,
    "",
    "[Your Email]",
    "hello@example.com\nBcc:other@example.com",
  ]) {
    assert.equal(hasContactEmail(recipient), false);
    assert.deepEqual(createContactDraft(recipient, draft), {
      ok: false,
      reason: "unconfigured",
    });
  }
});

test("blank fields and invalid sender emails are rejected", () => {
  for (const invalid of [
    { ...draft, name: "   " },
    { ...draft, email: "invalid" },
    { ...draft, message: "\n " },
  ]) {
    assert.deepEqual(createContactDraft("owner@example.com", invalid), {
      ok: false,
      reason: "invalid",
    });
  }
});

test("a configured recipient produces a correctly addressed email draft", () => {
  const result = createContactDraft("owner@example.com", draft);
  assert.equal(result.ok, true);
  const url = new URL(result.url);
  assert.equal(url.protocol, "mailto:");
  assert.equal(decodeURIComponent(url.pathname), "owner@example.com");
  assert.equal(
    url.searchParams.get("subject"),
    "Portfolio enquiry from A visitor",
  );
  assert.equal(
    url.searchParams.get("body"),
    "Name: A visitor\nEmail: visitor@example.com\n\nHello!",
  );
});

test("Unicode, newlines and query characters stay inside the message", () => {
  const result = createContactDraft("owner@example.com", {
    name: "សួស្តី & Sam",
    email: "visitor+work@example.com",
    message: "First line\nSecond? &bcc=other@example.com #hello",
  });
  assert.equal(result.ok, true);
  const url = new URL(result.url);
  assert.deepEqual([...url.searchParams.keys()], ["subject", "body"]);
  assert.equal(
    url.searchParams.get("subject"),
    "Portfolio enquiry from សួស្តី & Sam",
  );
  assert.match(
    url.searchParams.get("body"),
    /Second\? &bcc=other@example.com #hello/,
  );
});
