var _i49712cf80c534c = class _i49712cf80c534c {
  static {
    __name(this, "_i49712cf80c534c");
  }
  static _r2ea4180d847d3a = "<chat-table-tab/>";
  static _r1b5b9481a56d91 = "&lt;chat-table-tab/&gt;";
  static _r7503ab84f5dabb = "a";
  static _r459aeaed167fd3 = /[ \t]+$/;
  static _r1dbbb6f8edb084 = /^[ \t]+/;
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
  static _r61c716cf492657 = [
    ["red", 16745861],
    ["orange", 16751445],
    ["yellow", 16769126],
    ["green", 6738794],
    ["cyan", 5233370],
    ["blue", 7057151],
    ["purple", 12688127],
    ["pink", 16745919],
  ];
  static _ra9d7927d45928c = _i49712cf80c534c.COLOUR_ARRAY.map(([e]) => e);
  static _rf0249650e33eb8(e) {
    return e === 16777215 ? _i49712cf80c534c._r61c716cf492657 : _i49712cf80c534c.COLOUR_ARRAY;
  }
  static _rda128cea86a378(e) {
    return `#${e.toString(16).padStart(6, "0").toUpperCase()}`;
  }
  static _rfda6fa0398ebb2(e, t) {
    for (let [r, a] of _i49712cf80c534c._rf0249650e33eb8(t)) if (r === e) return _i49712cf80c534c._rda128cea86a378(a);
    return null;
  }
  static applyColourToChat(e, t) {
    for (let [r, a] of _i49712cf80c534c._rf0249650e33eb8(t))
      if (e.indexOf(`@${r}@`) === 0) {
        let s = e.substring(r.length + 2);
        if (s.charAt(0) === " ") {
          s = s.substring(1);
        }
        return `<font color="${_i49712cf80c534c._rda128cea86a378(a)}">${s}</font>`;
      }
    return e;
  }
  static tokenize(e) {
    let t = [];
    let r = "";
    let a = false;
    for (let s = 0; s < e.length; s++) {
      let o = e.charAt(s);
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
    for (let t of this.tokenize(e)) if (this._rc2cd71fc2af97b(t)) return true;
    return false;
  }
  static escapeTableTabMarker(e) {
    return e == null ? null : e.split(this._r2ea4180d847d3a).join(this._r1b5b9481a56d91);
  }
  static applyToElements(e, t, r = false) {
    if (e.length === 0) return "";
    if (r) {
      e = this.escapeTableTabMarker(e);
    }
    let a = _i49712cf80c534c.tokenize(e);
    let s = [];
    for (let o = 0; o < a.length; o++) {
      let d = a[o];
      if (this._r30edd4f65fcf68(d)) {
        let c = d.substring(1, d.length - 1).toLowerCase();
        let f = c.charAt(0) === "/";
        if (r && this._rc2cd71fc2af97b(d)) {
          this._r510a64fcd18362(a, o);
          a[o] = this._r2ea4180d847d3a;
        } else if (f) {
          c = c.substring(1);
          if (s.length > 0 && s[s.length - 1]?.tag === c) {
            let l = s.pop();
            if (c === "b" || c === "i" || c === "u") {
              a[l.index] = `<${c}>`;
              a[o] = `</${c}>`;
            } else {
              let b = _i49712cf80c534c._rfda6fa0398ebb2(c, t);
              if (b != null) {
                a[l.index] = `<font color="${b}">`;
                a[o] = "</font>";
              }
            }
          }
        } else if (c === "b" || c === "i" || c === "u" || _i49712cf80c534c._ra9d7927d45928c.includes(c)) {
          s.push({ tag: c, index: o });
        }
      }
    }
    return a.join("");
  }
  static _r30edd4f65fcf68(e) {
    return (
      e.charAt(0) === "[" && e.charAt(e.length - 1) === "]" && (e.charAt(1) === "/" || (e.length > 2 && e.length <= 10))
    );
  }
  static _rc2cd71fc2af97b(e) {
    return (
      this._r30edd4f65fcf68(e) &&
      e.charAt(1) !== "/" &&
      e.substring(1, e.length - 1).toLowerCase() === this._r7503ab84f5dabb
    );
  }
  static _r510a64fcd18362(e, t) {
    if (t > 0) {
      e[t - 1] = String(e[t - 1]).replace(this._r459aeaed167fd3, "");
    }
    if (t + 1 < e.length) {
      e[t + 1] = String(e[t + 1]).replace(this._r1dbbb6f8edb084, "");
    }
  }
};
