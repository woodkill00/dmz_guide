import { servicePath } from "../../src/domain/local-services.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import destinations from "../../src/ui/map-destinations.json" with { type: "json" };
import { renderMainNavigation } from "../../src/ui/site-navigation.mjs";
import { featurePages } from "../../src/ui/hub-page.mjs";
import { features, featureURL } from "../../src/ui/feature-registry.mjs";
import { renderSiteMap } from "../../src/ui/navigation-page.mjs";

test("058 shared surfaces keep Boss in Track and full directory preserves every authored map destination", () => {
  const all = [...destinations.tools, ...destinations.planner];
  assert.equal(destinations.planner.length, 27);
  assert.equal(new Set(all.map(([id]) => id)).size, all.length);
  assert.equal(
    destinations.planner.some(([id]) =>
      ["enabled", "largeMarkers", "save", "delete", "apply"].includes(id),
    ),
    false,
  );
  for (const surface of ["guide", "map", "help", "studio"]) {
    const html = renderMainNavigation({
      surface,
      packId: "private:never-forward",
    });
    assert.equal((html.match(/aria-label="Main navigation"/g) || []).length, 1);
    assert(!html.includes('data-feature-id="tool-layers"'));
    assert(html.includes('data-feature-id="features"'));
    const bossHref =
      surface === "studio"
        ? servicePath("guide", "/map/?tool=boss-checklist")
        : ["map", "help"].includes(surface)
          ? "/?tool=boss-checklist"
          : "/map/?tool=boss-checklist";
    assert.equal(
      html.split('href="' + bossHref + '"').length - 1,
      1,
      surface + ": Boss stays in Track",
    );
    assert.ok(html.includes(">Boss checklist</a>"));
    assert.ok(html.includes('aria-label="Track subsections"'));
    assert.ok(html.includes(">Content Studio<"));
    for (const href of html.matchAll(/href="([^"]+)"/g))
      if (href[1].includes("?tool="))
        assert.ok(!href[1].includes("pack=") && !href[1].includes("private:"));
  }
  const directory = featurePages().find((p) => p.page === "features").body;
  for (const [id] of all) {
    const identity = id === "boss-checklist" ? id : "tool-" + id;
    const feature = features.find((f) => f.id === identity);
    assert.equal(
      directory.split('data-feature-id="' + identity + '"').length - 1,
      1,
      "Directory target " + id,
    );
    assert(directory.includes('href="' + featureURL(feature) + '"'));
  }
  for (const href of directory.matchAll(/href="([^"]+)"/g))
    if (href[1].includes("?tool="))
      assert(!href[1].includes("pack=") && !href[1].includes("private:"));
});

test("042 sitemap lists the same local navigation-only tools without private identities", () => {
  const html = renderSiteMap([], []);
  for (const [id] of [...destinations.tools, ...destinations.planner])
    assert.ok(html.includes("/map/?tool=" + id));
  assert.ok(
    !html.includes("boss=") &&
      !html.includes("session=") &&
      !html.includes("pack="),
  );
});
