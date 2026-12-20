function formatMarketplaceOfferTimeLeft(timeLeftMinutes, localization) {
  let clampedMinutes = Math.max(1, timeLeftMinutes);
  let hours = Math.floor(clampedMinutes / 60);
  let minutes = clampedMinutes % 60;
  let minutesText = localizeWithParameter(
    localization,
    "friendlytime.minutes",
    "%amount% min",
    "amount",
    String(minutes),
  );
  let timeText =
    hours > 0
      ? localizeWithParameter(localization, "friendlytime.hours", "%amount% h", "amount", String(hours)) +
        " " +
        minutesText
      : minutesText;
  return localizeWithParameter(
    localization,
    "catalog.marketplace.offer.time_left",
    "Time left: %time%",
    "time",
    timeText,
  );
}
__name(formatMarketplaceOfferTimeLeft, "formatMarketplaceOfferTimeLeft");
