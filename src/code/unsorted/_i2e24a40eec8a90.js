var _i2e24a40eec8a90 = class {
  static {
    __name(this, "_i2e24a40eec8a90");
  }
  static COLUMN_GAP = 8;
  static LITERAL_TAB_SPACES = "    ";
  static MEASUREMENT_GUARD_BASE = "|";
  static apply(e, t, r, a, s, o, d) {
    s |= 0;
    if (!d) {
      if (r.tabStops == null) {
        r.tabStops = [];
      }
      this.configureTextField(e, r, a, s, true);
      e.htmlText = t;
      return;
    }
    let c = t
      .split("	")
      .join(this.LITERAL_TAB_SPACES)
      .replace(
        /\r\n?/g,
        `
`,
      );
    let f = this.calculateLayout(e, c, r, a, s, o);
    r.tabStops = f.tabStops;
    this.configureTextField(e, r, a, s, true);
    e.htmlText = this.createRenderedHtml(c, f.terminalRows);
  }
  static calculateLayout(e, t, r, a, s, o) {
    let d = [];
    let c = [];
    for (let w of t.split(`
`)) {
      let I = w.split(_i49712cf80c534c.TABLE_TAB_MARKER);
      d.push(I);
      for (let C of I) c.push(C);
    }
    let f = this.createMeasurementGuard(t);
    let l =
      c.join(
        f +
          `
`,
      ) + f;
    r.tabStops = [];
    this.configureTextField(e, r, a, s, false);
    e.htmlText = l;
    let b = [];
    let _ = [];
    let u = 0;
    for (let w = 0; w < d.length; w++) {
      let I = d[w];
      for (let C = 0; C < I.length; C++) {
        let W = this.getCellWidth(e, u, f);
        if (C < I.length - 1 && (b[C] == null || W > b[C])) {
          b[C] = W;
        }
        if (C === I.length - 1 && I.length > 1) {
          _[w] = !this.hasVisibleContent(e, u, f);
        }
        u++;
      }
    }
    let p = Math.max(1, Math.round(this.COLUMN_GAP * o)) | 0;
    let m = 0;
    let v = [];
    for (let w of b) {
      m = (m + (Math.ceil(Number(w)) | 0) + p) | 0;
      v.push(m);
    }
    return { tabStops: v, terminalRows: _ };
  }
  static createMeasurementGuard(e) {
    let t = this.MEASUREMENT_GUARD_BASE;
    for (; e.indexOf(t) !== -1;) t += this.MEASUREMENT_GUARD_BASE;
    return t;
  }
  static getCellWidth(e, t, r) {
    let a = e.getLineOffset(t);
    let o = e.getLineText(t).lastIndexOf(r);
    let d = e.getCharBoundaries(a + o);
    let c = e.getLineMetrics(t);
    return d != null ? Math.max(0, d.x - c.x) : Math.max(0, c.width);
  }
  static hasVisibleContent(e, t, r) {
    let a = e.getLineText(t);
    return a.substring(0, a.lastIndexOf(r)).search(/[^ \t]/) !== -1;
  }
  static createRenderedHtml(e, t) {
    return e
      .split(
        `
`,
      )
      .map((r, a) => {
        if (t[a]) {
          let s = r.lastIndexOf(_i49712cf80c534c.TABLE_TAB_MARKER);
          r = r.substring(0, s) + r.substring(s + _i49712cf80c534c.TABLE_TAB_MARKER.length);
        }
        return r.split(_i49712cf80c534c.TABLE_TAB_MARKER).join("	");
      }).join(`
`);
  }
  static configureTextField(e, t, r, a, s) {
    e.styleSheet = null;
    e.defaultTextFormat = t;
    e.styleSheet = r;
    e.width = a;
    e.wordWrap = s;
  }
};
