var TradingNameScamDetector = class TradingNameScamDetector {
  static {
    __name(this, "TradingNameScamDetector");
  }
  static MAX_CASE_CHANGES = 2;
  static MAX_SMALL_PUNCTUATION_DEVIATIONS = 2;
  static ALLOWED_PUNCTUATION = "_-=?!@:.,;";
  static SMALL_PUNCTUATION = ".,:";
  static EXTRA_ALLOWED_LETTERS = "\xC5\xC4\xD6\xE5\xE4\xF6\u015E\xC7\xDC\u011E\u015F\xE7\u0131\xFC\u011F";
  static CONFUSABLE_GROUPS = [
    "0Oo\xD6\xF6",
    "1lI!",
    ".,",
    ";:",
    "A\xC5\xC4a\xE5\xE4",
    "C\xC7c\xE7",
    "G\u011Eg\u011F",
    "S\u015Es\u015F",
    "U\xDCu\xFC",
  ];
  static _confusableGroupByCharacter = null;
  static detect(e, t, r) {
    return new TradingNameScamDetectionResult(
      TradingNameScamDetector.collectMatchingNames(e, t),
      TradingNameScamDetector.collectMatchingNames(e, r),
    );
  }
  static isPotentialScamName(e, t) {
    return e == null ||
      t == null ||
      e.length === 0 ||
      t.length === 0 ||
      e === t ||
      !TradingNameScamDetector.isAllowedName(e) ||
      !TradingNameScamDetector.isAllowedName(t)
      ? false
      : TradingNameScamDetector.compareNames(e, t, 0, 0, 0, 0, new Map());
  }
  static collectMatchingNames(e, t) {
    let r = [];
    if (t == null || e == null || e.length === 0) return r;
    let a = new Set();
    for (let s of t) {
      let o = typeof s == "string" ? s : null;
      if (o == null || o.length === 0 || o === e) continue;
      let d = `name:${o}`;
      if (!a.has(d)) {
        if (TradingNameScamDetector.isPotentialScamName(e, o)) {
          a.add(d);
          r.push(o);
        }
      }
    }
    return r;
  }
  static compareNames(e, t, r, a, s, o, d) {
    if (s > TradingNameScamDetector.MAX_SMALL_PUNCTUATION_DEVIATIONS || o > TradingNameScamDetector.MAX_CASE_CHANGES)
      return false;
    let c = `${r}|${a}|${s}|${o}`;
    let f = d.get(c);
    if (f !== void 0) return f;
    let l = false;
    if (r === e.length && a === t.length) l = true;
    else if (r < e.length && a < t.length) {
      let b = e.charAt(r);
      let _ = t.charAt(a);
      if (b === _) {
        l = TradingNameScamDetector.compareNames(e, t, r + 1, a + 1, s, o, d);
      } else {
        if (TradingNameScamDetector.isCaseOnlyChange(b, _)) {
          l = TradingNameScamDetector.compareNames(e, t, r + 1, a + 1, s, o + 1, d);
        } else {
          if (TradingNameScamDetector.areConfusable(b, _)) {
            l = TradingNameScamDetector.compareNames(e, t, r + 1, a + 1, s, o, d);
          }
        }
      }
    }
    if (!l && r < e.length && TradingNameScamDetector.isSmallPunctuation(e.charAt(r))) {
      l = TradingNameScamDetector.compareNames(e, t, r + 1, a, s + 1, o, d);
    }
    if (!l && a < t.length && TradingNameScamDetector.isSmallPunctuation(t.charAt(a))) {
      l = TradingNameScamDetector.compareNames(e, t, r, a + 1, s + 1, o, d);
    }
    d.set(c, l);
    return l;
  }
  static isAllowedName(e) {
    for (let i = 0; i < e.length; i++) if (!TradingNameScamDetector.isAllowedCharacter(e.charAt(i))) return false;
    return true;
  }
  static isAllowedCharacter(e) {
    if (e == null || e.length !== 1) return false;
    let t = e.charCodeAt(0);
    return (t >= 48 && t <= 57) || (t >= 65 && t <= 90) || (t >= 97 && t <= 122)
      ? true
      : TradingNameScamDetector.ALLOWED_PUNCTUATION.includes(e) ||
          TradingNameScamDetector.EXTRA_ALLOWED_LETTERS.includes(e);
  }
  static isLetter(e) {
    if (e == null || e.length !== 1) return false;
    let t = e.charCodeAt(0);
    return (t >= 65 && t <= 90) || (t >= 97 && t <= 122) || TradingNameScamDetector.EXTRA_ALLOWED_LETTERS.includes(e);
  }
  static isCaseOnlyChange(e, t) {
    return !TradingNameScamDetector.isLetter(e) || !TradingNameScamDetector.isLetter(t) || e === t
      ? false
      : e.toLowerCase() === t.toLowerCase() && e.toUpperCase() === t.toUpperCase();
  }
  static isSmallPunctuation(e) {
    return TradingNameScamDetector.SMALL_PUNCTUATION.includes(e);
  }
  static areConfusable(e, t) {
    if (e == null || t == null || e === t) return false;
    let confusableGroupByCharacter = TradingNameScamDetector.getConfusableGroupByCharacter();
    let a = confusableGroupByCharacter.get(e);
    let s = confusableGroupByCharacter.get(t);
    return a != null && a === s;
  }
  static getConfusableGroupByCharacter() {
    if (TradingNameScamDetector._confusableGroupByCharacter == null) {
      TradingNameScamDetector._confusableGroupByCharacter = new Map();
      for (let e of TradingNameScamDetector.CONFUSABLE_GROUPS)
        for (let i = 0; i < e.length; i++) TradingNameScamDetector._confusableGroupByCharacter.set(e.charAt(i), e);
    }
    return TradingNameScamDetector._confusableGroupByCharacter;
  }
};
