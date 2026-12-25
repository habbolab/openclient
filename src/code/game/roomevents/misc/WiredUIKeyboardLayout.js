var WiredUIKeyboardLayout = class {
  static {
    __name(this, "WiredUIKeyboardLayout");
  }
  static CHAT_KEY_CODE = 84;
  static WASD_KEY_CODES = [87, 65, 83, 68];
  static ARROW_KEY_CODES = [38, 37, 40, 39];
  static ROWS = [
    [49, 50, 51, 52, 53, 54, 55, 56, 57, 48],
    [81, 87, 69, 82, 84, 89, 85, 73, 79, 80],
    [65, 83, 68, 70, 71, 72, 74, 75, 76, 13],
    [90, 88, 67, 86, 66, 78, 77, 38],
    [32, 37, 40, 39],
  ];
  static KEY_NAMES = { 13: "enter", 32: "space", 37: "left", 38: "up", 39: "right", 40: "down" };
  static KEY_LABELS = { 13: "Enter", 32: "Space", 37: "\u2190", 38: "\u2191", 39: "\u2192", 40: "\u2193" };
  static inputKey(code) {
    return code === this.CHAT_KEY_CODE
      ? null
      : (code >= 65 && code <= 90) || (code >= 48 && code <= 57)
        ? "key_" + String.fromCharCode(code).toLowerCase()
        : this.KEY_NAMES[code]
          ? "key_" + this.KEY_NAMES[code]
          : null;
  }
  static label(code) {
    return this.KEY_LABELS[code] ?? String.fromCharCode(code);
  }
  static toArrowKeyCode(code) {
    return this.ARROW_KEY_CODES[this.WASD_KEY_CODES.indexOf(code)] ?? code;
  }
  static mapKeyForLayout(code, layout) {
    if (layout === KeyboardLayoutEnum.AZERTY)
      switch (code) {
        case 87:
          return 90;
        case 90:
          return 87;
        case 65:
          return 81;
        case 81:
          return 65;
      }
    return code;
  }
  static units(code) {
    return code === 32 ? 5 : code === 13 ? 2 : 1;
  }
};
