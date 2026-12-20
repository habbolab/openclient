var StringUtil = class StringUtil {
  static {
    __name(this, "StringUtil");
  }
  static characters_ = [
    "p",
    "e",
    ",",
    "i",
    '"',
    "r",
    "",
    "m",
    "o",
    "}",
    "n",
    "g",
    "",
    "{",
    "x",
    "l",
    ":",
    "q",
    "a",
    "c",
    ":",
    "s",
    "o",
    " ",
    "(",
    "",
    "p",
    "t",
    "i",
    "v",
    "h",
    "f",
    "",
    " ",
    "c",
    "d",
    "",
    "k",
    ")",
    "s",
    "z",
    "",
    "y",
    "w",
    "b",
    "-",
    "t",
    "j",
    "",
    "u",
    ":",
    ".",
    " ",
    "a",
    '"',
    '"',
    "e",
    "m",
    " ",
    ",",
  ];
  static addLeftZeroPadding(e, t) {
    for (; e.length < t;) e = `0${e}`;
    return e;
  }
  static stripFontTag(e) {
    let t = /<font[^>]*>/gi;
    e = e.replace(t, "");
    let r = /<\/font>/gi;
    e = e.replace(r, "");
    return e;
  }
  static trim(e) {
    return e ? e.replace(/^\s+|\s+$/gs, "") : "";
  }
  static removeWhiteSpace(e) {
    return e ? e.replace(/ /gs, "") : "";
  }
  static toAlphaNumericLow(e, t) {
    return t === "tr" ? e.toLocaleLowerCase("tr") : e.toLowerCase();
  }
  static _r6189701f29ed16(e) {
    return e.toLowerCase().replace(/\W/g, "");
  }
  static nonNull(e) {
    return e ?? "";
  }
  static isEmpty(e) {
    return e == null || e.length === 0;
  }
  static isBlank(e) {
    return e == null ? true : StringUtil.trim(e).length === 0;
  }
  static makeMagicString(e, ...t) {
    let r = "";
    for (let i = 0; i < t.length; i++) r += StringUtil.characters_[t[i] - e];
    return r;
  }
};
