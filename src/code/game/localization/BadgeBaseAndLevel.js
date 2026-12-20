var BadgeBaseAndLevel = class {
  static {
    __name(this, "BadgeBaseAndLevel");
  }
  _base = "";
  _level = 1;
  constructor(badgeId) {
    let baseEnd = badgeId.length - 1;
    for (; baseEnd > 0 && this.isNumber(badgeId.charAt(baseEnd));) baseEnd -= 1;
    this._base = badgeId.substring(0, baseEnd + 1);
    let levelText = badgeId.substring(baseEnd + 1);
    if (levelText.length > 0) {
      this._level = Number.parseInt(levelText, 10);
    }
  }
  get base() {
    return this._base;
  }
  get level() {
    return this._level;
  }
  set level(level) {
    this._level = Math.max(1, level);
  }
  get badgeId() {
    return `${this._base}${this._level}`;
  }
  isNumber(character) {
    let charCode = character.charCodeAt(0);
    return charCode >= 48 && charCode <= 57;
  }
};
