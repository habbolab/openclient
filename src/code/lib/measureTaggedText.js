function measureTaggedText(i, e, t, r, a, s, o, d, c) {
  let f = parseTaggedText(i, e);
  if (collapseNewlines(e.whiteSpace))
    for (let oe = 0; oe < f.length; oe++) {
      let He = f[oe];
      f[oe] = { text: He.text.replace(lineBreakRegex, " "), style: He.style };
    }
  let b = [];
  let _ = [];
  for (let oe of f) {
    let He = oe.text.split(newlineSplitRegex);
    for (let le = 0; le < He.length; le++) {
      let Qe = He[le];
      if (
        Qe ===
          `\r
` ||
        Qe === "\r" ||
        Qe ===
          `
`
      ) {
        b.push(_);
        _ = [];
      } else {
        if (Qe.length > 0) {
          _.push({ text: Qe, style: oe.style });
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
  let E = e._fontString;
  let R = o(E);
  if (R.fontSize === 0) {
    R.fontSize = e.fontSize;
    R.ascent = e.fontSize;
  }
  let k = "";
  let S = !!e.dropShadow;
  let G = e._stroke?.width || 0;
  for (let oe of u) {
    let He = 0;
    let le = R.ascent;
    let Qe = R.descent;
    let wt = "";
    for (let _e of oe) {
      let Se = _e.style._fontString;
      let Pe = o(Se);
      if (Se !== k) {
        r.font = Se;
        k = Se;
      }
      let Ee = a(_e.text, _e.style.letterSpacing, r);
      He += Ee;
      le = Math.max(le, Pe.ascent);
      Qe = Math.max(Qe, Pe.descent);
      wt += _e.text;
      let pr = _e.style._stroke?.width || 0;
      if (pr > G) {
        G = pr;
      }
      if (!S && _e.style.dropShadow) {
        S = true;
      }
    }
    if (oe.length === 0) {
      le = R.ascent;
      Qe = R.descent;
    }
    p.push(He);
    m.push(le);
    v.push(Qe);
    I.push(wt);
    let q = e.lineHeight || le + Qe;
    w.push(q + e.leading);
    C = Math.max(C, He);
  }
  let z = G;
  let Y = C + z + (e.dropShadow ? e.dropShadow.distance : 0);
  let X = 0;
  for (let oe = 0; oe < w.length; oe++) X += w[oe];
  X = Math.max(X, w[0] + z);
  let ee = X + (e.dropShadow ? e.dropShadow.distance : 0);
  let te = e.lineHeight || R.fontSize;
  return {
    width: Y,
    height: ee,
    lines: I,
    lineWidths: p,
    lineHeight: te + e.leading,
    maxLineWidth: C,
    fontProperties: R,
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
      let E = w._fontString;
      if (E !== u) {
        t.font = E;
        u = E;
      }
      C = r(v, w.letterSpacing, t) + w.letterSpacing;
      _[I] = C;
    }
    return C;
  }, "measureTokenWidth");
  let m = [];
  for (let v of i) {
    let w = tokenizeTaggedRuns(v);
    let I = m.length;
    let C = __name((X) => {
      let ee = 0;
      let te = X;
      do {
        let { token: oe, style: He } = w[te];
        ee += p(oe, He);
        te++;
      } while (te < w.length && w[te].continuesFromPrevious);
      return ee;
    }, "getWordGroupWidth");
    let E = __name((X) => {
      let ee = [];
      let te = X;
      do {
        ee.push({ token: w[te].token, style: w[te].style });
        te++;
      } while (te < w.length && w[te].continuesFromPrevious);
      return ee;
    }, "getWordGroupTokens");
    let R = [];
    let k = 0;
    let S = !l;
    let G = null;
    let z = __name(() => {
      if (G && G.text.length > 0) {
        R.push(G);
      }
      G = null;
    }, "flushBuildingRun");
    let Y = __name(() => {
      z();
      if (R.length > 0) {
        let X = R[R.length - 1];
        X.text = trimRight(X.text);
        if (X.text.length === 0) {
          R.pop();
        }
      }
      m.push(R);
      R = [];
      k = 0;
      S = false;
    }, "startNewLine");
    for (let X = 0; X < w.length; X++) {
      let { token: ee, style: te, continuesFromPrevious: oe } = w[X];
      let He = p(ee, te);
      if (l) {
        let wt = isBreakingSpace(ee);
        let q = G?.text[G.text.length - 1] ?? R[R.length - 1]?.text.slice(-1) ?? "";
        let _e = q ? isBreakingSpace(q) : false;
        if (wt && _e) continue;
      }
      let le = !oe;
      let Qe = le ? C(X) : He;
      if (Qe > b && le) {
        if ((k > 0 && Y(), f)) {
          let wt = E(X);
          for (let q = 0; q < wt.length; q++) {
            let _e = wt[q].token;
            let Se = wt[q].style;
            let Pe = getCharacterGroups(_e, f, s, a);
            for (let Ee of Pe) {
              let pr = p(Ee, Se);
              if (pr + k > b) {
                Y();
              }
              if (!G || G.style !== Se) {
                z();
                G = { text: Ee, style: Se };
              } else {
                G.text += Ee;
              }
              k += pr;
            }
          }
          X += wt.length - 1;
        } else {
          let wt = E(X);
          z();
          m.push(wt.map((q) => ({ text: q.token, style: q.style })));
          S = false;
          X += wt.length - 1;
        }
      } else if (Qe + k > b && le) {
        if (isBreakingSpace(ee)) {
          S = false;
          continue;
        }
        Y();
        G = { text: ee, style: te };
        k = He;
      } else if (oe && !f) {
        if (!G || G.style !== te) {
          z();
          G = { text: ee, style: te };
        } else {
          G.text += ee;
        }
        k += He;
      } else {
        let wt = isBreakingSpace(ee);
        if (k === 0 && wt && !S) continue;
        if (!G || G.style !== te) {
          z();
          G = { text: ee, style: te };
        } else {
          G.text += ee;
        }
        k += He;
      }
    }
    z();
    if (R.length > 0) {
      let X = R[R.length - 1];
      X.text = trimRight(X.text);
      if (X.text.length === 0) {
        R.pop();
      }
    }
    if (R.length > 0 || m.length === I) {
      m.push(R);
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
