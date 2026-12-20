var FriendlyTime = class FriendlyTime {
  static {
    __name(this, "FriendlyTime");
  }
  static SECONDS_PER_MINUTE = 60;
  static SECONDS_PER_HOUR = 60 * FriendlyTime.SECONDS_PER_MINUTE;
  static SECONDS_IN_DAY = 24 * FriendlyTime.SECONDS_PER_HOUR;
  static SECONDS_PER_WEEK = 7 * FriendlyTime.SECONDS_IN_DAY;
  static SECONDS_PER_MONTH = 30 * FriendlyTime.SECONDS_IN_DAY;
  static SECONDS_IN_YEAR = 365 * FriendlyTime.SECONDS_IN_DAY;
  static getFriendlyTime(localizationManager, t, r = "", a = 3) {
    return t > a * FriendlyTime.SECONDS_IN_YEAR
      ? FriendlyTime.getLocalization(
          localizationManager,
          `friendlytime.years${r}`,
          Math.round(t / FriendlyTime.SECONDS_IN_YEAR),
        )
      : t > a * FriendlyTime.SECONDS_PER_MONTH
        ? FriendlyTime.getLocalization(
            localizationManager,
            `friendlytime.months${r}`,
            Math.round(t / FriendlyTime.SECONDS_PER_MONTH),
          )
        : t > a * FriendlyTime.SECONDS_IN_DAY
          ? FriendlyTime.getLocalization(
              localizationManager,
              `friendlytime.days${r}`,
              Math.round(t / FriendlyTime.SECONDS_IN_DAY),
            )
          : t > a * FriendlyTime.SECONDS_PER_HOUR
            ? FriendlyTime.getLocalization(
                localizationManager,
                `friendlytime.hours${r}`,
                Math.round(t / FriendlyTime.SECONDS_PER_HOUR),
              )
            : t > a * FriendlyTime.SECONDS_PER_MINUTE
              ? FriendlyTime.getLocalization(
                  localizationManager,
                  `friendlytime.minutes${r}`,
                  Math.round(t / FriendlyTime.SECONDS_PER_MINUTE),
                )
              : FriendlyTime.getLocalization(localizationManager, `friendlytime.seconds${r}`, Math.round(t));
  }
  static getShortFriendlyTime(localizationManager, t, r = "", a = 3) {
    return t > a * FriendlyTime.SECONDS_IN_YEAR
      ? FriendlyTime.getLocalization(
          localizationManager,
          `friendlytime.years.short${r}`,
          Math.round(t / FriendlyTime.SECONDS_IN_YEAR),
        )
      : t > a * FriendlyTime.SECONDS_PER_MONTH
        ? FriendlyTime.getLocalization(
            localizationManager,
            `friendlytime.months.short${r}`,
            Math.round(t / FriendlyTime.SECONDS_PER_MONTH),
          )
        : t > a * FriendlyTime.SECONDS_IN_DAY
          ? FriendlyTime.getLocalization(
              localizationManager,
              `friendlytime.days.short${r}`,
              Math.round(t / FriendlyTime.SECONDS_IN_DAY),
            )
          : t > a * FriendlyTime.SECONDS_PER_HOUR
            ? FriendlyTime.getLocalization(
                localizationManager,
                `friendlytime.hours.short${r}`,
                Math.round(t / FriendlyTime.SECONDS_PER_HOUR),
              )
            : t > a * FriendlyTime.SECONDS_PER_MINUTE
              ? FriendlyTime.getLocalization(
                  localizationManager,
                  `friendlytime.minutes.short${r}`,
                  Math.round(t / FriendlyTime.SECONDS_PER_MINUTE),
                )
              : FriendlyTime.getLocalization(localizationManager, `friendlytime.seconds.short${r}`, Math.round(t));
  }
  static getLocalization(localizationManager, t, r) {
    return localizationManager.getLocalizationWithParams(t, t, "amount", r.toString());
  }
};
