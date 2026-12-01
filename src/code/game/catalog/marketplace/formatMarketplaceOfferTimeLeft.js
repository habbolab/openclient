function formatMarketplaceOfferTimeLeft(i, e) {
  let t = Math.max(1, i);
  let r = Math.floor(t / 60);
  let a = t % 60;
  let s = localizeWithParameter(e, "friendlytime.minutes", "%amount% min", "amount", String(a));
  let o = r > 0 ? localizeWithParameter(e, "friendlytime.hours", "%amount% h", "amount", String(r)) + " " + s : s;
  return localizeWithParameter(e, "catalog.marketplace.offer.time_left", "Time left: %time%", "time", o);
}
__name(formatMarketplaceOfferTimeLeft, "formatMarketplaceOfferTimeLeft");
