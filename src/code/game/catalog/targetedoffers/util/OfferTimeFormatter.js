var OfferTimeFormatter = class {
  static {
    __name(this, "OfferTimeFormatter");
  }
  static getStringFromSeconds(e, t) {
    if (e == null) return this.convertSecondsToTime(t);
    let r = Math.floor(t / 60 / 60);
    return r > 24
      ? FriendlyTime.getFriendlyTime(e, t, "", 1)
      : r > 0
        ? FriendlyTime.getLocalization(e, "friendlytime.hours.short", r)
        : this.convertSecondsToTime(t);
  }
  static convertSecondsToTime(e) {
    let t = Math.floor(e / 60 / 60);
    let r = Math.floor((e - t * 60 * 60) / 60);
    let a = e - t * 60 * 60 - r * 60;
    let s = "";
    if (t > 0) {
      s = `${t}:`;
    }
    s += r < 10 ? `0${r}` : `${r}`;
    if (t === 0) {
      s += ":";
      s += a < 10 ? `0${a}` : `${a}`;
    }
    return s;
  }
};
