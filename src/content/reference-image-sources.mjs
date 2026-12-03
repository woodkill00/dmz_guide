// Only cover images count; a skin's bonus-trait icon is not its portrait.
export function sourceArtworkCards(main, { type, sourcePage = null }) {
  if (!["trait", "operator", "vehicle", "skin"].includes(type))
    throw Error("Unsupported source card type");
  return [
    ...main.querySelectorAll(
      type === "skin" ? "article.skin-card" : "a." + type + "-card",
    ),
  ]
    .slice(0, 501)
    .map((card) => ({
      name: card.querySelector("." + type + "-card__name")?.textContent.trim(),
      url: type === "skin" ? sourcePage : card.href,
      images: [...card.querySelectorAll("." + type + "-card__image > img")].map(
        (n) => n.currentSrc || n.src,
      ),
    }));
}
