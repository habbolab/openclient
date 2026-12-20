var WiredUIKeyboardLayout = class {
  static {
    __name(this, "WiredUIKeyboardLayout");
  }
  static _reb7d29ce41f437 = 84;
  static _rc3db095599e7a1 = [87, 65, 83, 68];
  static _rff3a15b3ae1621 = [38, 37, 40, 39];
  static ROWS = [
    [49, 50, 51, 52, 53, 54, 55, 56, 57, 48],
    [81, 87, 69, 82, 84, 89, 85, 73, 79, 80],
    [65, 83, 68, 70, 71, 72, 74, 75, 76, 13],
    [90, 88, 67, 86, 66, 78, 77, 38],
    [32, 37, 40, 39],
  ];
  static _re23f97f8de203c = { 13: "enter", 32: "space", 37: "left", 38: "up", 39: "right", 40: "down" };
  static _r38b0c371819688 = { 13: "Enter", 32: "Space", 37: "\u2190", 38: "\u2191", 39: "\u2192", 40: "\u2193" };
  static _rae37d8d4b335ac(code) {
    return code === this._reb7d29ce41f437
      ? null
      : (code >= 65 && code <= 90) || (code >= 48 && code <= 57)
        ? "key_" + String.fromCharCode(code).toLowerCase()
        : this._re23f97f8de203c[code]
          ? "key_" + this._re23f97f8de203c[code]
          : null;
  }
  static label(code) {
    return this._r38b0c371819688[code] ?? String.fromCharCode(code);
  }
  static _re51c43460001af(code) {
    return this._rff3a15b3ae1621[this._rc3db095599e7a1.indexOf(code)] ?? code;
  }
  static _r58c2b118c0f1c3(code, layout) {
    if (layout === KeyboardLayoutEnum._r7af31ccb1bbcce)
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
