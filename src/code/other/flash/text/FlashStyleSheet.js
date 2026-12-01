var FlashStyleSheet = class {
  static {
    __name(this, "FlashStyleSheet");
  }
  _styles = new globalThis.Map();
  parseCSS(e) {
    let t = /([^{]+)\{([^}]*)\}/g;
    let r;
    for (; (r = t.exec(e)) != null;) {
      let a = r[1]?.trim();
      let s = r[2] ?? "";
      if (!a) continue;
      let o = {};
      for (let d of s.split(";")) {
        let [c, f] = d.split(":");
        let l = c?.trim();
        let b = f?.trim();
        if (!(!l || !b)) {
          o[this.cssNameToCamelCase(l)] = b;
        }
      }
      this._styles.set(a, o);
    }
  }
  getStyle(e) {
    return this._styles.get(e) ?? null;
  }
  setStyle(e, t) {
    this._styles.set(e, { ...t });
  }
  cssNameToCamelCase(e) {
    return e.replace(/-([a-z])/g, (t, r) => r.toUpperCase());
  }
};
