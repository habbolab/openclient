function measureTaggedText(i, e, t, r, a, s, o, d, c) {
  let f = parseTaggedText(i, e);
  if (collapseNewlines(e.whiteSpace))
    for (let i = 0; i < f.length; i++) {
      let Ue = f[i];
      f[i] = { text: Ue.text.replace(lineBreakRegex, " "), style: Ue.style };
    }
  let b = [];
  let _ = [];
  for (let ce of f) {
    let Ue = ce.text.split(newlineSplitRegex);
    for (let i = 0; i < Ue.length; i++) {
      let Ye = Ue[i];
      if (
        Ye ===
          `\r
` ||
        Ye === "\r" ||
        Ye ===
          `
`
      ) {
        b.push(_);
        _ = [];
      } else {
        if (Ye.length > 0) {
          _.push({ text: Ye, style: ce.style });
        }
      }
    }
  }
  if (_.length > 0 || b.length === 0) {
    b.push(_);
  }
  let u = t ? wordWrapTaggedLines(b, e, r, s, d, c) : b;
  let p = [];
  let m = [];
  let v = [];
  let w = [];
  let I = [];
  let C = 0;
  let fontString = e._fontString;
  let T = o(fontString);
  if (T.fontSize === 0) {
    T.fontSize = e.fontSize;
    T.ascent = e.fontSize;
  }
  let k = "";
  let S = !!e.dropShadow;
  let V = e._stroke?.width || 0;
  for (let ce of u) {
    let Ue = 0;
    let me = T.ascent;
    let Ye = T.descent;
    let Ct = "";
    for (let pe of ce) {
      let fontString = pe.style._fontString;
      let Oe = o(fontString);
      if (fontString !== k) {
        r.font = fontString;
        k = fontString;
      }
      let Ae = a(pe.text, pe.style.letterSpacing, r);
      Ue += Ae;
      me = Math.max(me, Oe.ascent);
      Ye = Math.max(Ye, Oe.descent);
      Ct += pe.text;
      let width = pe.style._stroke?.width || 0;
      if (width > V) {
        V = width;
      }
      if (!S && pe.style.dropShadow) {
        S = true;
      }
    }
    if (ce.length === 0) {
      me = T.ascent;
      Ye = T.descent;
    }
    p.push(Ue);
    m.push(me);
    v.push(Ye);
    I.push(Ct);
    let lineHeight = e.lineHeight || me + Ye;
    w.push(lineHeight + e.leading);
    C = Math.max(C, Ue);
  }
  let z = V;
  let X = C + z + (e.dropShadow ? e.dropShadow.distance : 0);
  let Y = 0;
  for (let i = 0; i < w.length; i++) Y += w[i];
  Y = Math.max(Y, w[0] + z);
  let te = Y + (e.dropShadow ? e.dropShadow.distance : 0);
  let lineHeight = e.lineHeight || T.fontSize;
  return {
    width: X,
    height: te,
    lines: I,
    lineWidths: p,
    lineHeight: lineHeight + e.leading,
    maxLineWidth: C,
    fontProperties: T,
    runsByLine: u,
    lineAscents: m,
    lineDescents: v,
    lineHeights: w,
    hasDropShadow: S,
  };
}
function wordWrapTaggedLines(i, e, t, r, a, s) {
  let { letterSpacing: o, whiteSpace: d, wordWrapWidth: c, breakWords: f } = e;
  let l = collapseSpaces(d);
  let b = c + o;
  let _ = {};
  let u = "";
  let p = __name((v, w) => {
    let I = `${v}|${w.styleKey}`;
    let C = _[I];
    if (C === void 0) {
      let fontString = w._fontString;
      if (fontString !== u) {
        t.font = fontString;
        u = fontString;
      }
      C = r(v, w.letterSpacing, t) + w.letterSpacing;
      _[I] = C;
    }
    return C;
  }, "measureTokenWidth");
  let m = [];
  for (let v of i) {
    let w = tokenizeTaggedRuns(v);
    let length = m.length;
    let C = __name((Y) => {
      let te = 0;
      let J = Y;
      do {
        let { token: ce, style: Ue } = w[J];
        te += p(ce, Ue);
        J++;
      } while (J < w.length && w[J].continuesFromPrevious);
      return te;
    }, "getWordGroupWidth");
    let W = __name((Y) => {
      let te = [];
      let J = Y;
      do {
        te.push({ token: w[J].token, style: w[J].style });
        J++;
      } while (J < w.length && w[J].continuesFromPrevious);
      return te;
    }, "getWordGroupTokens");
    let T = [];
    let k = 0;
    let S = !l;
    let V = null;
    let z = __name(() => {
      if (V && V.text.length > 0) {
        T.push(V);
      }
      V = null;
    }, "flushBuildingRun");
    let X = __name(() => {
      z();
      if (T.length > 0) {
        let Y = T[T.length - 1];
        Y.text = trimRight(Y.text);
        if (Y.text.length === 0) {
          T.pop();
        }
      }
      m.push(T);
      T = [];
      k = 0;
      S = false;
    }, "startNewLine");
    for (let Y = 0; Y < w.length; Y++) {
      let { token: te, style: J, continuesFromPrevious: ce } = w[Y];
      let Ue = p(te, J);
      if (l) {
        let Ct = isBreakingSpace(te);
        let q = V?.text[V.text.length - 1] ?? T[T.length - 1]?.text.slice(-1) ?? "";
        let pe = q ? isBreakingSpace(q) : false;
        if (Ct && pe) continue;
      }
      let me = !ce;
      let Ye = me ? C(Y) : Ue;
      if (Ye > b && me) {
        if ((k > 0 && X(), f)) {
          let Ct = W(Y);
          for (let j = 0; j < Ct.length; j++) {
            let token = Ct[j].token;
            let style = Ct[j].style;
            let characterGroups = getCharacterGroups(token, f, s, a);
            for (let Ae of characterGroups) {
              let wr = p(Ae, style);
              if (wr + k > b) {
                X();
              }
              if (!V || V.style !== style) {
                z();
                V = { text: Ae, style };
              } else {
                V.text += Ae;
              }
              k += wr;
            }
          }
          Y += Ct.length - 1;
        } else {
          let Ct = W(Y);
          z();
          m.push(Ct.map((q) => ({ text: q.token, style: q.style })));
          S = false;
          Y += Ct.length - 1;
        }
      } else if (Ye + k > b && me) {
        if (isBreakingSpace(te)) {
          S = false;
          continue;
        }
        X();
        V = { text: te, style: J };
        k = Ue;
      } else if (ce && !f) {
        if (!V || V.style !== J) {
          z();
          V = { text: te, style: J };
        } else {
          V.text += te;
        }
        k += Ue;
      } else {
        let Ct = isBreakingSpace(te);
        if (k === 0 && Ct && !S) continue;
        if (!V || V.style !== J) {
          z();
          V = { text: te, style: J };
        } else {
          V.text += te;
        }
        k += Ue;
      }
    }
    z();
    if (T.length > 0) {
      let Y = T[T.length - 1];
      Y.text = trimRight(Y.text);
      if (Y.text.length === 0) {
        T.pop();
      }
    }
    if (T.length > 0 || m.length === length) {
      m.push(T);
    }
  }
  return m;
}
function tokenizeTaggedRuns(i) {
  let e = [];
  let t = false;
  for (let r of i) {
    let a = tokenize(r.text);
    let s = true;
    for (let o of a) {
      let d = isBreakingSpace(o) || isNewline(o);
      let c = s && t && !d;
      e.push({ token: o, style: r.style, continuesFromPrevious: c });
      t = !d;
      s = false;
    }
  }
  return e;
}
var lineBreakRegex;
var initMeasureTaggedText = __esm(() => {
  "use strict";

  initParseTaggedText();
  initIsNewline();
  lineBreakRegex = /\r\n|\r|\n/g;
  __name(measureTaggedText, "measureTaggedText");
  __name(wordWrapTaggedLines, "wordWrapTaggedLines");
  __name(tokenizeTaggedRuns, "tokenizeTaggedRuns");
});
