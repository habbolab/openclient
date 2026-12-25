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
  static addLeftZeroPadding(text, length) {
    for (; text.length < length;) text = `0${text}`;
    return text;
  }
  static stripFontTag(text) {
    let openTagPattern = /<font[^>]*>/gi;
    text = text.replace(openTagPattern, "");
    let closeTagPattern = /<\/font>/gi;
    text = text.replace(closeTagPattern, "");
    return text;
  }
  static trim(text) {
    return text ? text.replace(/^\s+|\s+$/gs, "") : "";
  }
  static removeWhiteSpace(text) {
    return text ? text.replace(/ /gs, "") : "";
  }
  static toAlphaNumericLow(text, locale) {
    return locale === "tr" ? text.toLocaleLowerCase("tr") : text.toLowerCase();
  }
  static toLowerCaseWithoutNonWordCharacters(text) {
    return text.toLowerCase().replace(/\W/g, "");
  }
  static nonNull(text) {
    return text ?? "";
  }
  static isEmpty(text) {
    return text == null || text.length === 0;
  }
  static isBlank(text) {
    return text == null ? true : StringUtil.trim(text).length === 0;
  }
  static makeMagicString(offset, ...indices) {
    let result = "";
    for (let i = 0; i < indices.length; i++) result += StringUtil.characters_[indices[i] - offset];
    return result;
  }
};
