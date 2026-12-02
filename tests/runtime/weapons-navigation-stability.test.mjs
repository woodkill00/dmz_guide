import test from "node:test";
import assert from "node:assert/strict";
import { isCurrentNavigation } from "../../src/client/navigation-menu.mjs";
import { weaponPageURL, weaponURL } from "../../src/domain/weapon-routes.mjs";
test("122 current weapon navigation preserves modified, external and different-section links", () => {
  const here = "https://example.test/armory/m4/?pack=sample#camos";
  const event = { button: 0 };
  const link = { href: here, target: "", hasAttribute: () => false };
  assert(isCurrentNavigation(event, link, here));
  for (const modifier of [
    "ctrlKey",
    "metaKey",
    "shiftKey",
    "altKey",
    "defaultPrevented",
  ])
    assert(
      !isCurrentNavigation({ ...event, [modifier]: true }, link, here),
      modifier,
    );
  for (const button of [1, 2])
    assert(!isCurrentNavigation({ button }, link, here));
  for (const href of [
    "https://other.test/armory/m4/?pack=sample#camos",
    "https://example.test/armory/m4/?pack=other#camos",
    "https://example.test/armory/m4/?pack=sample#reference",
    "https://[",
  ])
    assert(!isCurrentNavigation(event, { ...link, href }, here), href);
  assert(!isCurrentNavigation(event, { ...link, target: "_blank" }, here));
  assert(
    !isCurrentNavigation(event, { ...link, hasAttribute: () => true }, here),
  );
});
test("122 weapon names open the heading while explicit section links retain anchors", () => {
  assert.equal(weaponPageURL("m4"), "/armory/m4/");
  assert.equal(weaponURL("m4", "camos"), "/armory/m4/#camos");
  assert.throws(() => weaponPageURL("../bad"));
});
