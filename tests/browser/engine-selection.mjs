/** Existing aggregates stay intact; shards must never silently select zero engines. */
export function selectBrowserEngines(args, defaults = ["chrome"]) {
  if (args.length === 0) return [...defaults];
  if (args.length === 1 && args[0] === "--engines")
    return ["firefox", "webkit"];
  if (args.length === 1 && /^--engine=(firefox|webkit)$/.test(args[0]))
    return [args[0].slice(9)];
  throw Error("Usage: [--engines | --engine=firefox | --engine=webkit]");
}
export function selectFeatureEngines(value = process.env.DMZ_TEST_ENGINE) {
  if (value === undefined) return ["chromium", "firefox", "webkit"];
  if (["chromium", "firefox", "webkit"].includes(value)) return [value];
  throw Error("Invalid feature engine selector");
}
