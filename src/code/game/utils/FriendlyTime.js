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
  static getFriendlyTime(localizationManager, seconds, suffix = "", threshold = 3) {
    return seconds > threshold * FriendlyTime.SECONDS_IN_YEAR
      ? FriendlyTime.getLocalization(
          localizationManager,
          `friendlytime.years${suffix}`,
          Math.round(seconds / FriendlyTime.SECONDS_IN_YEAR),
        )
      : seconds > threshold * FriendlyTime.SECONDS_PER_MONTH
        ? FriendlyTime.getLocalization(
            localizationManager,
            `friendlytime.months${suffix}`,
            Math.round(seconds / FriendlyTime.SECONDS_PER_MONTH),
          )
        : seconds > threshold * FriendlyTime.SECONDS_IN_DAY
          ? FriendlyTime.getLocalization(
              localizationManager,
              `friendlytime.days${suffix}`,
              Math.round(seconds / FriendlyTime.SECONDS_IN_DAY),
            )
          : seconds > threshold * FriendlyTime.SECONDS_PER_HOUR
            ? FriendlyTime.getLocalization(
                localizationManager,
                `friendlytime.hours${suffix}`,
                Math.round(seconds / FriendlyTime.SECONDS_PER_HOUR),
              )
            : seconds > threshold * FriendlyTime.SECONDS_PER_MINUTE
              ? FriendlyTime.getLocalization(
                  localizationManager,
                  `friendlytime.minutes${suffix}`,
                  Math.round(seconds / FriendlyTime.SECONDS_PER_MINUTE),
                )
              : FriendlyTime.getLocalization(localizationManager, `friendlytime.seconds${suffix}`, Math.round(seconds));
  }
  static getShortFriendlyTime(localizationManager, seconds, suffix = "", threshold = 3) {
    return seconds > threshold * FriendlyTime.SECONDS_IN_YEAR
      ? FriendlyTime.getLocalization(
          localizationManager,
          `friendlytime.years.short${suffix}`,
          Math.round(seconds / FriendlyTime.SECONDS_IN_YEAR),
        )
      : seconds > threshold * FriendlyTime.SECONDS_PER_MONTH
        ? FriendlyTime.getLocalization(
            localizationManager,
            `friendlytime.months.short${suffix}`,
            Math.round(seconds / FriendlyTime.SECONDS_PER_MONTH),
          )
        : seconds > threshold * FriendlyTime.SECONDS_IN_DAY
          ? FriendlyTime.getLocalization(
              localizationManager,
              `friendlytime.days.short${suffix}`,
              Math.round(seconds / FriendlyTime.SECONDS_IN_DAY),
            )
          : seconds > threshold * FriendlyTime.SECONDS_PER_HOUR
            ? FriendlyTime.getLocalization(
                localizationManager,
                `friendlytime.hours.short${suffix}`,
                Math.round(seconds / FriendlyTime.SECONDS_PER_HOUR),
              )
            : seconds > threshold * FriendlyTime.SECONDS_PER_MINUTE
              ? FriendlyTime.getLocalization(
                  localizationManager,
                  `friendlytime.minutes.short${suffix}`,
                  Math.round(seconds / FriendlyTime.SECONDS_PER_MINUTE),
                )
              : FriendlyTime.getLocalization(
                  localizationManager,
                  `friendlytime.seconds.short${suffix}`,
                  Math.round(seconds),
                );
  }
  static getLocalization(localizationManager, key, amount) {
    return localizationManager.getLocalizationWithParams(key, key, "amount", amount.toString());
  }
};
