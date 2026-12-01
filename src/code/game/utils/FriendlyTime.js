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
  static getFriendlyTime(e, t, r = "", a = 3) {
    return t > a * FriendlyTime.SECONDS_IN_YEAR
      ? FriendlyTime.getLocalization(e, `friendlytime.years${r}`, Math.round(t / FriendlyTime.SECONDS_IN_YEAR))
      : t > a * FriendlyTime.SECONDS_PER_MONTH
        ? FriendlyTime.getLocalization(e, `friendlytime.months${r}`, Math.round(t / FriendlyTime.SECONDS_PER_MONTH))
        : t > a * FriendlyTime.SECONDS_IN_DAY
          ? FriendlyTime.getLocalization(e, `friendlytime.days${r}`, Math.round(t / FriendlyTime.SECONDS_IN_DAY))
          : t > a * FriendlyTime.SECONDS_PER_HOUR
            ? FriendlyTime.getLocalization(e, `friendlytime.hours${r}`, Math.round(t / FriendlyTime.SECONDS_PER_HOUR))
            : t > a * FriendlyTime.SECONDS_PER_MINUTE
              ? FriendlyTime.getLocalization(
                  e,
                  `friendlytime.minutes${r}`,
                  Math.round(t / FriendlyTime.SECONDS_PER_MINUTE),
                )
              : FriendlyTime.getLocalization(e, `friendlytime.seconds${r}`, Math.round(t));
  }
  static getShortFriendlyTime(e, t, r = "", a = 3) {
    return t > a * FriendlyTime.SECONDS_IN_YEAR
      ? FriendlyTime.getLocalization(e, `friendlytime.years.short${r}`, Math.round(t / FriendlyTime.SECONDS_IN_YEAR))
      : t > a * FriendlyTime.SECONDS_PER_MONTH
        ? FriendlyTime.getLocalization(
            e,
            `friendlytime.months.short${r}`,
            Math.round(t / FriendlyTime.SECONDS_PER_MONTH),
          )
        : t > a * FriendlyTime.SECONDS_IN_DAY
          ? FriendlyTime.getLocalization(e, `friendlytime.days.short${r}`, Math.round(t / FriendlyTime.SECONDS_IN_DAY))
          : t > a * FriendlyTime.SECONDS_PER_HOUR
            ? FriendlyTime.getLocalization(
                e,
                `friendlytime.hours.short${r}`,
                Math.round(t / FriendlyTime.SECONDS_PER_HOUR),
              )
            : t > a * FriendlyTime.SECONDS_PER_MINUTE
              ? FriendlyTime.getLocalization(
                  e,
                  `friendlytime.minutes.short${r}`,
                  Math.round(t / FriendlyTime.SECONDS_PER_MINUTE),
                )
              : FriendlyTime.getLocalization(e, `friendlytime.seconds.short${r}`, Math.round(t));
  }
  static getLocalization(e, t, r) {
    return e.getLocalizationWithParams(t, t, "amount", r.toString());
  }
};
