export const VERIFICATION_LIMITS = Object.freeze({
  depth: 16,
  refs: 100,
  sources: 16,
  note: 4000,
  label: 200,
  page: 50,
  decisions: 2000,
  logBytes: 2097152,
  exportBytes: 4194304,
  drafts: 50,
  draftBytes: 262144,
  images: 9,
  imageBytes: 2097152,
  dimension: 2048,
  pixels: 4194304,
  binaryBytes: 104857600,
});
const field = (id, title, question, caution) => ({
  id,
  title,
  question,
  caution,
});
const identity = field(
  "identity",
  "Identity",
  "Compare the in-game name, variant, aliases and category. Is this the same item?",
  "Similar names alone do not establish identity.",
);
const sources = field(
  "sources",
  "Sources",
  "Open the dated reports. Which original source supports this specific fact?",
  "Copied or translated reports are not independent evidence.",
);
const picture = field(
  "picture",
  "Picture",
  "Is this exact item artwork, a shared category symbol, or a contextual screenshot?",
  "A shared glyph or room photo does not confirm exact item artwork. Keep originals private.",
);
const acquisition = field(
  "acquisition",
  "Acquisition & locations",
  "Where was this found: map, floor, region, container, and conditions?",
  "Found once does not mean guaranteed spawn. An unsuccessful search does not prove absence.",
);
const recipe = field(
  "recipe",
  "Recipe",
  "Check station (FOB or X01), every input, output count, currency, unlocks and consumed versus retained items.",
  "A recipe menu alone may not establish consumption. Different stations can have different recipes.",
);
const position = field(
  "position",
  "Position & floor",
  "Check the coordinate space, floor and nearby landmarks. Is this an entrance or the loot container?",
  "Unknown registration blocks position approval. A grid cell is only an approximate location.",
);
const access = field(
  "access",
  "Locked room & access",
  "Check the entrance, required keys (all or alternatives), inner lockers, consumption and alternative entrances.",
  "Rooms, doors and containers are distinct. Unknown access requirements remain unknown.",
);
const route = field(
  "route",
  "Route segment",
  "Walk this exact segment. Record direction, movement mode, floors, doors, obstacles and connector endpoints.",
  "Proximity lines are hypotheses. Only the observed segment and conditions can be confirmed.",
);
const requirements = field(
  "requirements",
  "Requirements",
  "Check each material/currency quantity, prerequisite, unlock and consumed/retained rule.",
  "Unknown is not zero. Owning materials does not mean the upgrade was completed.",
);
const steps = field(
  "steps",
  "Objective instructions",
  "Compare every objective line, count, target and place with the in-game Order.",
  "Reported chapter sequence is not proof of fixed in-game page placement.",
);
const stats = field(
  "stats",
  "DMZ measurements",
  "Record the mode/build, exact weapon/Apex/attachments, distance, hit region, target health/armor, method and repeated trials.",
  "Unknown target health cannot yield exact damage from shots-to-kill. Retain provider untested warnings and provisional *WZ history.",
);
export const verificationProtocols = Object.freeze({
  item: [
    identity,
    field(
      "rarity",
      "Rarity",
      "Compare the displayed rarity and variant.",
      "Do not infer rarity from an unrelated icon color.",
    ),
    picture,
    field(
      "stack",
      "Stacks & secure slots",
      "Record observed stack count, tested maximum and slot restrictions at entry/extraction.",
      "An observed stack is not necessarily the maximum. Secure outputs cannot exceed the confirmed bag slots (owner maximum 4).",
    ),
    acquisition,
    recipe,
    sources,
  ],
  recipe: [identity, recipe, requirements, sources],
  order: [
    identity,
    field(
      "page",
      "Page & chapter",
      "Check the actual game page, map and chapter. Record whether the number is observed or navigation-only.",
      "Keep source-assigned and navigation-assigned page numbers separate.",
    ),
    steps,
    requirements,
    acquisition,
    field(
      "rewards",
      "Rewards",
      "Compare each reward and quantity with the game.",
      "Reviewing rewards never grants them to your profile.",
    ),
    picture,
    sources,
  ],
  upgrade: [
    identity,
    field(
      "tier",
      "Tier & prerequisites",
      "Check the tier number and previous/alternative unlocks.",
      "Roman numerals and similar titles must not merge separate tiers.",
    ),
    requirements,
    field(
      "effects",
      "Unlock effects",
      "Check what completing this upgrade actually unlocks.",
      "A manual field lock is an update preference, not proof.",
    ),
    picture,
    sources,
  ],
  location: [identity, position, access, acquisition, picture, sources],
  map: [identity, position, route, picture, sources],
  marker: [identity, position, access, acquisition, route, sources],
  key: [identity, acquisition, access, picture, sources],
  weapon: [identity, stats, acquisition, picture, sources],
  attachment: [identity, stats, requirements, sources],
  guide: [identity, steps, acquisition, picture, sources],
});
export const protocolVersion = 1;
export function requiredObservationConditions(field) {
  if (field === "stats")
    return [
      "stat",
      "variant",
      "attachments",
      "rangeMeters",
      "hitRegion",
      "targetHealth",
      "targetArmor",
      "trials",
      "timingMethod",
      "uncertainty",
    ];
  if (field === "position")
    return [
      "map",
      "floor",
      "landmarks",
      "coordinateSpace",
      "x",
      "y",
      "registration",
    ];
  if (field === "route")
    return [
      "segmentId",
      "startFloor",
      "endFloor",
      "direction",
      "movementMode",
      "doorState",
      "obstructions",
      "connector",
      "graphBinding",
    ];
  if (field === "access")
    return [
      "entrance",
      "keyIds",
      "keyCondition",
      "keyConsumption",
      "alternativeEntrance",
      "innerContainer",
    ];
  if (field === "recipe" || field === "requirements")
    return [
      "station",
      "outputCount",
      "inputCounts",
      "unlocks",
      "consumedOrRetained",
    ];
  if (field === "stack")
    return [
      "observedStack",
      "testedMaximum",
      "secureSlots",
      "entryOrExtraction",
    ];
  return [];
}
export function protocolFor(subject) {
  return verificationProtocols[subject.kind] || verificationProtocols.guide;
}
export const verificationSteps = [
  "Identify",
  "Compare",
  "Check",
  "Record",
  "Review and save",
];
export const fieldKeys = Object.freeze({
  identity: ["id", "name", "title", "aliases", "category", "kind", "variant"],
  rarity: ["rarity"],
  picture: ["assetId", "assetIds", "image", "images", "icon"],
  acquisition: [
    "acquisition",
    "locations",
    "locationIds",
    "loot",
    "requirements",
    "unlockReports",
    "unlock",
  ],
  recipe: [
    "inputs",
    "output",
    "station",
    "eligibility",
    "ingredientsKnown",
    "recipes",
    "prerequisites",
    "requirements",
  ],
  stack: ["stack", "stackSize", "maxStack", "unit", "slots"],
  position: [
    "x",
    "y",
    "floor",
    "coordinates",
    "grid",
    "mapId",
    "coordinateVersion",
    "registration",
  ],
  access: [
    "requiredUses",
    "possibleUses",
    "alternativeUses",
    "requirements",
    "access",
    "entrance",
    "locations",
    "prerequisites",
    "keyIds",
  ],
  route: [
    "points",
    "path",
    "from",
    "to",
    "direction",
    "blocked",
    "floor",
    "coordinateVersion",
    "registration",
    "access",
  ],
  requirements: [
    "requirements",
    "inputs",
    "prerequisites",
    "requirementsKnown",
    "consumption",
    "unlock",
    "upgrade",
  ],
  steps: ["description", "body", "steps", "tasks", "relatedIds"],
  page: [
    "page",
    "orderPage",
    "orderSet",
    "chapter",
    "navigationPage",
    "pageAssignment",
  ],
  rewards: ["rewards", "effects"],
  tier: ["upgrade", "prerequisites", "tier", "name"],
  effects: ["effects", "upgrade"],
  stats: [
    "stats",
    "official",
    "report",
    "effects",
    "weapons",
    "slots",
    "patches",
  ],
  sources: [
    "sourceIds",
    "sources",
    "source",
    "sourceURL",
    "capturedAt",
    "status",
  ],
});
