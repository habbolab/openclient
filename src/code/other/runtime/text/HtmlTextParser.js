var HtmlTextParser = class HtmlTextParser {
  static {
    __name(this, "HtmlTextParser");
  }
  static createEmptyRunState() {
    return { bold: null, italic: null, underline: null, color: null, href: null, cssClass: null, selectors: [] };
  }
  static parseHtmlText(e, t = null) {
    let r = [];
    let a = [];
    let s = [];
    let o = "";
    let d = [];
    let c = { ...HtmlTextParser.createEmptyRunState() };
    let f = false;
    for (let l of e.match(/<[^>]+>|[^<]+/g) ?? []) {
      if (l.startsWith("<")) {
        let u = /^<\s*(\/)?\s*([a-z0-9]+)([^>]*)>$/i.exec(l);
        if (u == null) continue;
        let p = u[1] === "/";
        let m = u[2].toLowerCase();
        let style = t?.getStyle(m);
        let w = u[3] ?? "";
        let I = /\bclass\s*=\s*['"]([^'"]+)['"]/i.exec(w);
        let C = [m];
        let W = I?.[1] ?? null;
        if (W != null) {
          C.push(`.${W}`);
          C.push(`${m}.${W}`);
        }
        if (!p && m === "img") {
          let k = __name((z) => {
            let X = new RegExp(`\\b${z}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(w.replace(/\/\s*$/, ""));
            return X == null ? null : HtmlTextParser.decodeHtmlEntities(X[1] ?? X[2] ?? X[3] ?? "");
          }, "attribute");
          let S = __name((z) => {
            let X = k(z);
            let Y = X == null || X.trim() === "" ? NaN : Number(X);
            return Number.isFinite(Y) && Y >= 0 ? Y : null;
          }, "numberAttribute");
          let V = k("src");
          if (V) {
            s.push({
              start: o.length,
              src: V,
              width: S("width"),
              height: S("height"),
              align: k("align")?.toLowerCase() === "right" ? "right" : "left",
              hspace: S("hspace") ?? 8,
              vspace: S("vspace") ?? 8,
            });
            f = true;
          }
          continue;
        }
        if (!p && m === "br") {
          f = true;
          let length = o.length;
          o += `
`;
          d.push(HtmlTextParser.createLineBreakRun(c, length));
          continue;
        }
        if (!p && m === "p") {
          f = true;
          let k = { ...c, cssClass: W ?? c.cssClass, selectors: C };
          r.push({ tag: m, state: { ...c }, breaksLineOnClose: true });
          c = k;
          continue;
        }
        if (p) {
          for (let i = r.length - 1; i >= 0; i--)
            if (r[i].tag === m) {
              if (r[i].breaksLineOnClose) {
                let length = o.length;
                o += `
`;
                d.push(HtmlTextParser.createLineBreakRun(c, length));
              }
              c = { ...r[i].state };
              r.splice(i, 1);
              break;
            }
          continue;
        }
        if (W != null || style != null || m === "span" || m === "h1" || m === "h2" || m === "h3") {
          f = true;
        }
        let T =
          style != null &&
          !["a", "b", "i", "u", "font", "span", "textformat"].includes(m) &&
          style.display?.toLowerCase() !== "inline";
        switch ((r.push({ tag: m, state: { ...c }, breaksLineOnClose: T }), m)) {
          case "b":
          case "strong":
            f = true;
            c.bold = true;
            break;
          case "i":
          case "em":
            f = true;
            c.italic = true;
            break;
          case "u":
            f = true;
            c.underline = true;
            break;
          case "font": {
            let k = /\bcolor\s*=\s*['"]?([^'"\s>]+)['"]?/i.exec(w);
            if (k != null) {
              f = true;
              c.color = HtmlTextParser.parseHexColor(k[1]);
            }
            break;
          }
          case "a": {
            let k = /\bhref\s*=\s*['"]([^'"]+)['"]/i.exec(w);
            f = true;
            c.href = k == null ? null : k[1].startsWith("event:") ? k[1].slice(6) : k[1];
            break;
          }
        }
        if (W != null) {
          c.cssClass = W;
        }
        c.selectors = C;
        continue;
      }
      let b = HtmlTextParser.decodeHtmlEntities(l);
      if (b.length === 0) continue;
      let length = o.length;
      o += b;
      d.push({
        text: b,
        start: length,
        end: length + b.length,
        bold: c.bold,
        italic: c.italic,
        underline: c.underline,
        color: c.color,
        href: c.href,
        cssClass: c.cssClass,
        selectors: [...c.selectors],
      });
      if (c.href != null) {
        a.push({ start: length, end: length + b.length, href: c.href });
      }
    }
    return { text: o, linkRanges: a, runs: d, hasFormatting: f, images: s };
  }
  static resolveRunStyles(e, t, r, a) {
    return e == null || e.length === 0
      ? [{ text: t, start: 0, end: t.length, style: r }]
      : e.map((s) => {
          let o = HtmlTextParser.lookupStyleProperty(s, "color", a);
          let d = HtmlTextParser.lookupStyleProperty(s, "textDecoration", a);
          let c = HtmlTextParser.lookupStyleProperty(s, "fontWeight", a);
          let f = HtmlTextParser.lookupStyleProperty(s, "fontStyle", a);
          let l = HtmlTextParser.lookupStyleProperty(s, "fontSize", a);
          let b = HtmlTextParser.lookupStyleProperty(s, "fontFamily", a);
          let _ = HtmlTextParser.lookupStyleProperty(s, "leading", a);
          return {
            text: s.text,
            start: s.start,
            end: s.end,
            style: {
              bold: s.bold ?? HtmlTextParser.parseFontWeightBold(c) ?? r.bold,
              italic: s.italic ?? HtmlTextParser.parseFontStyleItalic(f) ?? r.italic,
              underline: s.underline ?? (d === "underline" ? true : r.underline),
              color: s.color ?? (o != null ? (HtmlTextParser.parseHexColor(o) ?? r.color) : r.color),
              href: s.href,
              cssClass: s.cssClass,
              fontFamily: HtmlTextParser.parseFirstFontFamily(b) ?? r.fontFamily,
              fontSize: HtmlTextParser.parsePixelValue(l) ?? r.fontSize,
              leading: HtmlTextParser.parsePixelValue(_) ?? r.leading,
            },
          };
        });
  }
  static decodeHtmlEntities(e) {
    return e
      .replace(/&nbsp;/gi, " ")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&amp;/gi, "&");
  }
  static createLineBreakRun(e, t) {
    return {
      text: `
`,
      start: t,
      end: t + 1,
      bold: e.bold,
      italic: e.italic,
      underline: e.underline,
      color: e.color,
      href: e.href,
      cssClass: e.cssClass,
      selectors: [...e.selectors],
    };
  }
  static lookupStyleProperty(e, t, r) {
    if (r == null) return null;
    let a = e.selectors.find((c) => !c.startsWith(".") && !c.includes(":") && !c.includes(".")) ?? null;
    let s = e.cssClass == null ? null : `.${e.cssClass}`;
    let o = a == null || e.cssClass == null ? null : `${a}.${e.cssClass}`;
    let d = e.href == null ? null : a == null ? "a:link" : `${a}:link`;
    return (
      (o == null ? null : (r.getStyle(o)?.[t] ?? null)) ??
      (s == null ? null : (r.getStyle(s)?.[t] ?? null)) ??
      (d == null ? null : (r.getStyle(d)?.[t] ?? null)) ??
      (e.href == null ? null : (r.getStyle("a:link")?.[t] ?? null)) ??
      (a == null ? null : (r.getStyle(a)?.[t] ?? null)) ??
      null
    );
  }
  static parsePixelValue(e) {
    if (e == null) return null;
    let t = /^\s*(-?\d+(?:\.\d+)?)\s*(px)?\s*$/i.exec(e);
    if (t == null) return null;
    let r = Number(t[1]);
    return Number.isFinite(r) ? r : null;
  }
  static parseFontWeightBold(e) {
    if (e == null) return null;
    let t = e.trim().toLowerCase();
    if (t === "bold" || t === "bolder") return true;
    if (t === "normal" || t === "lighter") return false;
    let r = Number(t);
    return Number.isFinite(r) ? r >= 600 : null;
  }
  static parseFontStyleItalic(e) {
    if (e == null) return null;
    let t = e.trim().toLowerCase();
    return t === "italic" || t === "oblique" ? true : t === "normal" ? false : null;
  }
  static parseFirstFontFamily(e) {
    if (e == null) return null;
    let t =
      e
        .split(",")[0]
        ?.trim()
        .replace(/^['"]|['"]$/g, "") ?? "";
    return t.length > 0 ? t : null;
  }
  static parseHexColor(e) {
    let t = e.trim();
    return /^#?[0-9a-f]{6}$/i.test(t) ? Number.parseInt(t.replace(/^#/, ""), 16) : null;
  }
};
