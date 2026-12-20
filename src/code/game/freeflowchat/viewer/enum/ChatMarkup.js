var ChatMarkup = class ChatMarkup {
  static {
    __name(this, "ChatMarkup");
  }
  static TABLE_TAB_MARKER = "<chat-table-tab/>";
  static ESCAPED_TABLE_TAB_MARKER = "&lt;chat-table-tab/&gt;";
  static TABLE_TAB_TAG = "a";
  static TRAILING_WHITESPACE = /[ \t]+$/;
  static LEADING_WHITESPACE = /^[ \t]+/;
  static COLOUR_ARRAY = [
    ["red", 9115929],
    ["orange", 10238720],
    ["yellow", 7297792],
    ["green", 32768],
    ["cyan", 32639],
    ["blue", 19609],
    ["purple", 4980812],
    ["pink", 10228827],
  ];
  static COLOUR_ARRAY_FOR_WHITE = [
    ["red", 16745861],
    ["orange", 16751445],
    ["yellow", 16769126],
    ["green", 6738794],
    ["cyan", 5233370],
    ["blue", 7057151],
    ["purple", 12688127],
    ["pink", 16745919],
  ];
  static _ra9d7927d45928c = ChatMarkup.COLOUR_ARRAY.map(([e]) => e);
  static getColourArray(e) {
    return e === 16777215 ? ChatMarkup.COLOUR_ARRAY_FOR_WHITE : ChatMarkup.COLOUR_ARRAY;
  }
  static toHexColor(e) {
    return `#${e.toString(16).padStart(6, "0").toUpperCase()}`;
  }
  static getHexColorForTag(e, t) {
    for (let [r, a] of ChatMarkup.getColourArray(t)) if (r === e) return ChatMarkup.toHexColor(a);
    return null;
  }
  static applyColourToChat(e, t) {
    for (let [r, a] of ChatMarkup.getColourArray(t))
      if (e.indexOf(`@${r}@`) === 0) {
        let s = e.substring(r.length + 2);
        if (s.charAt(0) === " ") {
          s = s.substring(1);
        }
        return `<font color="${ChatMarkup.toHexColor(a)}">${s}</font>`;
      }
    return e;
  }
  static tokenize(e) {
    let t = [];
    let r = "";
    let a = false;
    for (let i = 0; i < e.length; i++) {
      let o = e.charAt(i);
      if (o === "[") {
        if (r.length > 0) {
          t.push(r);
          r = "";
        }
        a = true;
        r += o;
      } else {
        if (o === "]" && a) {
          r += o;
          t.push(r);
          r = "";
          a = false;
        } else {
          r += o;
        }
      }
    }
    if (r.length > 0) {
      t.push(r);
    }
    return t;
  }
  static hasTableTabMarkup(e) {
    for (let t of this.tokenize(e)) if (this.isOpeningTableTabToken(t)) return true;
    return false;
  }
  static escapeTableTabMarker(e) {
    return e == null ? null : e.split(this.TABLE_TAB_MARKER).join(this.ESCAPED_TABLE_TAB_MARKER);
  }
  static applyToElements(e, t, r = false) {
    if (e.length === 0) return "";
    if (r) {
      e = this.escapeTableTabMarker(e);
    }
    let a = ChatMarkup.tokenize(e);
    let s = [];
    for (let i = 0; i < a.length; i++) {
      let d = a[i];
      if (this.isMarkupToken(d)) {
        let c = d.substring(1, d.length - 1).toLowerCase();
        let f = c.charAt(0) === "/";
        if (r && this.isOpeningTableTabToken(d)) {
          this.trimHorizontalWhitespaceAroundTab(a, i);
          a[i] = this.TABLE_TAB_MARKER;
        } else if (f) {
          c = c.substring(1);
          if (s.length > 0 && s[s.length - 1]?.tag === c) {
            let l = s.pop();
            if (c === "b" || c === "i" || c === "u") {
              a[l.index] = `<${c}>`;
              a[i] = `</${c}>`;
            } else {
              let hexColorForTag = ChatMarkup.getHexColorForTag(c, t);
              if (hexColorForTag != null) {
                a[l.index] = `<font color="${hexColorForTag}">`;
                a[i] = "</font>";
              }
            }
          }
        } else if (c === "b" || c === "i" || c === "u" || ChatMarkup._ra9d7927d45928c.includes(c)) {
          s.push({ tag: c, index: i });
        }
      }
    }
    return a.join("");
  }
  static isMarkupToken(e) {
    return (
      e.charAt(0) === "[" && e.charAt(e.length - 1) === "]" && (e.charAt(1) === "/" || (e.length > 2 && e.length <= 10))
    );
  }
  static isOpeningTableTabToken(e) {
    return (
      this.isMarkupToken(e) && e.charAt(1) !== "/" && e.substring(1, e.length - 1).toLowerCase() === this.TABLE_TAB_TAG
    );
  }
  static trimHorizontalWhitespaceAroundTab(e, t) {
    if (t > 0) {
      e[t - 1] = String(e[t - 1]).replace(this.TRAILING_WHITESPACE, "");
    }
    if (t + 1 < e.length) {
      e[t + 1] = String(e[t + 1]).replace(this.LEADING_WHITESPACE, "");
    }
  }
};
