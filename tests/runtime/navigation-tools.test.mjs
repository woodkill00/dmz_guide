import { servicePath } from "../../src/domain/local-services.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import destinations from "../../src/ui/map-destinations.json" with { type: "json" };
import { renderMainNavigation } from "../../src/ui/site-navigation.mjs";
import { renderSiteMap } from "../../src/ui/navigation-page.mjs";

test("058 every shared surface exposes boss in Track and every authored map destination once", () => {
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
    for (const [id] of all) {
      const prefix = ["map", "help"].includes(surface) ? "" : "/map";
      const href =
        surface === "studio"
          ? servicePath("guide", "/map/?tool=" + id)
          : prefix + "/?tool=" + id;
      assert.equal(
        html.split('href="' + href + '"').length - 1,
        1,
        surface + ": " + id,
      );
      assert(
        html.includes(
          'data-feature-id="' +
            (id === "boss-checklist" ? id : "tool-" + id) +
            '"',
        ),
      );
      if (!["map", "help"].includes(surface))
        assert(html.includes('target="_blank"'));
    }
    assert.ok(html.includes(">Boss checklist</a>"));
    assert.ok(html.includes('aria-label="Track subsections"'));
    assert.ok(html.includes(">Content Studio<"));
    for (const href of html.matchAll(/href="([^"]+)"/g))
      if (href[1].includes("?tool="))
        assert.ok(!href[1].includes("pack=") && !href[1].includes("private:"));
  }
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
