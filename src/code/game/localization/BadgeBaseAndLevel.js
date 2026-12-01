var BadgeBaseAndLevel = class {
  static {
    __name(this, "BadgeBaseAndLevel");
  }
  _base = "";
  _level = 1;
  constructor(e) {
    let t = e.length - 1;
    for (; t > 0 && this.isNumber(e.charAt(t));) t -= 1;
    this._base = e.substring(0, t + 1);
    let r = e.substring(t + 1);
    if (r.length > 0) {
      this._level = Number.parseInt(r, 10);
    }
  }
  get base() {
    return this._base;
  }
  get level() {
    return this._level;
  }
  set level(e) {
    this._level = Math.max(1, e);
  }
  get badgeId() {
    return `${this._base}${this._level}`;
  }
  isNumber(e) {
    let t = e.charCodeAt(0);
    return t >= 48 && t <= 57;
  }
};
