var OfferTimeFormatter = class {
  static {
    __name(this, "OfferTimeFormatter");
  }
  static getStringFromSeconds(localization, seconds) {
    if (localization == null) return this.convertSecondsToTime(seconds);
    let hours = Math.floor(seconds / 60 / 60);
    return hours > 24
      ? FriendlyTime.getFriendlyTime(localization, seconds, "", 1)
      : hours > 0
        ? FriendlyTime.getLocalization(localization, "friendlytime.hours.short", hours)
        : this.convertSecondsToTime(seconds);
  }
  static convertSecondsToTime(seconds) {
    let hours = Math.floor(seconds / 60 / 60);
    let minutes = Math.floor((seconds - hours * 60 * 60) / 60);
    let remainingSeconds = seconds - hours * 60 * 60 - minutes * 60;
    let text = "";
    if (hours > 0) {
      text = `${hours}:`;
    }
    text += minutes < 10 ? `0${minutes}` : `${minutes}`;
    if (hours === 0) {
      text += ":";
      text += remainingSeconds < 10 ? `0${remainingSeconds}` : `${remainingSeconds}`;
    }
    return text;
  }
};
