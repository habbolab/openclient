var ChatTabLayout = class {
  static {
    __name(this, "ChatTabLayout");
  }
  static COLUMN_GAP = 8;
  static LITERAL_TAB_SPACES = "    ";
  static MEASUREMENT_GUARD_BASE = "|";
  static apply(textField, t, textFormat, styleSheet, s, o, d) {
    s |= 0;
    if (!d) {
      if (textFormat.tabStops == null) {
        textFormat.tabStops = [];
      }
      this.configureTextField(textField, textFormat, styleSheet, s, true);
      textField.htmlText = t;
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
    let f = this.calculateLayout(textField, c, textFormat, styleSheet, s, o);
    textFormat.tabStops = f.tabStops;
    this.configureTextField(textField, textFormat, styleSheet, s, true);
    textField.htmlText = this.createRenderedHtml(c, f.terminalRows);
  }
  static calculateLayout(textField, t, textFormat, styleSheet, s, o) {
    let d = [];
    let c = [];
    for (let w of t.split(`
`)) {
      let I = w.split(ChatMarkup.TABLE_TAB_MARKER);
      d.push(I);
      for (let C of I) c.push(C);
    }
    let measurementGuard = this.createMeasurementGuard(t);
    let l =
      c.join(
        measurementGuard +
          `
`,
      ) + measurementGuard;
    textFormat.tabStops = [];
    this.configureTextField(textField, textFormat, styleSheet, s, false);
    textField.htmlText = l;
    let b = [];
    let _ = [];
    let u = 0;
    for (let i = 0; i < d.length; i++) {
      let I = d[i];
      for (let j = 0; j < I.length; j++) {
        let cellWidth = this.getCellWidth(textField, u, measurementGuard);
        if (j < I.length - 1 && (b[j] == null || cellWidth > b[j])) {
          b[j] = cellWidth;
        }
        if (j === I.length - 1 && I.length > 1) {
          _[i] = !this.hasVisibleContent(textField, u, measurementGuard);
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
  static getCellWidth(textField, t, r) {
    let lineOffset = textField.getLineOffset(t);
    let o = textField.getLineText(t).lastIndexOf(r);
    let charBoundaries = textField.getCharBoundaries(lineOffset + o);
    let lineMetrics = textField.getLineMetrics(t);
    return charBoundaries != null ? Math.max(0, charBoundaries.x - lineMetrics.x) : Math.max(0, lineMetrics.width);
  }
  static hasVisibleContent(textField, t, r) {
    let lineText = textField.getLineText(t);
    return lineText.substring(0, lineText.lastIndexOf(r)).search(/[^ \t]/) !== -1;
  }
  static createRenderedHtml(e, t) {
    return e
      .split(
        `
`,
      )
      .map((r, a) => {
        if (t[a]) {
          let s = r.lastIndexOf(ChatMarkup.TABLE_TAB_MARKER);
          r = r.substring(0, s) + r.substring(s + ChatMarkup.TABLE_TAB_MARKER.length);
        }
        return r.split(ChatMarkup.TABLE_TAB_MARKER).join("	");
      }).join(`
`);
  }
  static configureTextField(textField, textFormat, styleSheet, a, s) {
    textField.styleSheet = null;
    textField.defaultTextFormat = textFormat;
    textField.styleSheet = styleSheet;
    textField.width = a;
    textField.wordWrap = s;
  }
};
