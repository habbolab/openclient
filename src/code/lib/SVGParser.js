function SVGParser(i, e) {
  if (typeof i == "string") {
    let o = document.createElement("div");
    o.innerHTML = i.trim();
    i = o.querySelector("svg");
  }
  let t = { context: e, defs: {}, path: new GraphicsPath() };
  parseSVGDefinitions(i, t);
  let r = i.children;
  let { fillStyle: a, strokeStyle: s } = parseSVGStyle(i, t);
  for (let o = 0; o < r.length; o++) {
    let d = r[o];
    if (d.nodeName.toLowerCase() !== "defs") {
      renderChildren(d, t, a, s);
    }
  }
  return e;
}
function renderChildren(i, e, t, r) {
  let a = i.children;
  let { fillStyle: s, strokeStyle: o } = parseSVGStyle(i, e);
  if (s && t) {
    t = { ...t, ...s };
  } else {
    if (s) {
      t = s;
    }
  }
  if (o && r) {
    r = { ...r, ...o };
  } else {
    if (o) {
      r = o;
    }
  }
  let d = !t && !r;
  if (d) {
    t = { color: 0 };
  }
  let c;
  let f;
  let l;
  let b;
  let _;
  let u;
  let p;
  let m;
  let v;
  let w;
  let I;
  let C;
  let W;
  let T;
  let k;
  let S;
  let V;
  switch (i.nodeName.toLowerCase()) {
    case "path": {
      T = i.getAttribute("d");
      let z = i.getAttribute("fill-rule");
      let X = extractSubpaths(T);
      let Y = z === "evenodd";
      let te = X.length > 1;
      if (Y && te) {
        let ce = X.map((me) => ({ path: me, area: calculatePathArea(me) }));
        ce.sort((me, Ye) => Ye.area - me.area);
        if (X.length > 3 || !checkForNestedPattern(ce))
          for (let me = 0; me < ce.length; me++) {
            let Ye = ce[me];
            let Ct = me === 0;
            e.context.beginPath();
            let q = new GraphicsPath(void 0, true);
            appendSVGPath(Ye.path, q);
            e.context.path(q);
            if (Ct) {
              if (t) {
                e.context.fill(t);
              }
              if (r) {
                e.context.stroke(r);
              }
            } else {
              e.context.cut();
            }
          }
        else
          for (let me = 0; me < ce.length; me++) {
            let Ye = ce[me];
            let Ct = me % 2 === 1;
            e.context.beginPath();
            let q = new GraphicsPath(void 0, true);
            appendSVGPath(Ye.path, q);
            e.context.path(q);
            if (Ct) {
              e.context.cut();
            } else {
              if (t) {
                e.context.fill(t);
              }
              if (r) {
                e.context.stroke(r);
              }
            }
          }
      } else {
        let ce = z ? z === "evenodd" : true;
        k = new GraphicsPath(T, ce);
        e.context.path(k);
        if (t) {
          e.context.fill(t);
        }
        if (r) {
          e.context.stroke(r);
        }
      }
      break;
    }
    case "circle":
      p = parseSVGFloatAttribute(i, "cx", 0);
      m = parseSVGFloatAttribute(i, "cy", 0);
      v = parseSVGFloatAttribute(i, "r", 0);
      e.context.ellipse(p, m, v, v);
      if (t) {
        e.context.fill(t);
      }
      if (r) {
        e.context.stroke(r);
      }
      break;
    case "rect":
      c = parseSVGFloatAttribute(i, "x", 0);
      f = parseSVGFloatAttribute(i, "y", 0);
      S = parseSVGFloatAttribute(i, "width", 0);
      V = parseSVGFloatAttribute(i, "height", 0);
      w = parseSVGFloatAttribute(i, "rx", 0);
      I = parseSVGFloatAttribute(i, "ry", 0);
      if (w || I) {
        e.context.roundRect(c, f, S, V, w || I);
      } else {
        e.context.rect(c, f, S, V);
      }
      if (t) {
        e.context.fill(t);
      }
      if (r) {
        e.context.stroke(r);
      }
      break;
    case "ellipse":
      p = parseSVGFloatAttribute(i, "cx", 0);
      m = parseSVGFloatAttribute(i, "cy", 0);
      w = parseSVGFloatAttribute(i, "rx", 0);
      I = parseSVGFloatAttribute(i, "ry", 0);
      e.context.beginPath();
      e.context.ellipse(p, m, w, I);
      if (t) {
        e.context.fill(t);
      }
      if (r) {
        e.context.stroke(r);
      }
      break;
    case "line":
      l = parseSVGFloatAttribute(i, "x1", 0);
      b = parseSVGFloatAttribute(i, "y1", 0);
      _ = parseSVGFloatAttribute(i, "x2", 0);
      u = parseSVGFloatAttribute(i, "y2", 0);
      e.context.beginPath();
      e.context.moveTo(l, b);
      e.context.lineTo(_, u);
      if (r) {
        e.context.stroke(r);
      }
      break;
    case "polygon":
      W = i.getAttribute("points");
      C = W.match(/-?\d+/g).map((z) => parseInt(z, 10));
      e.context.poly(C, true);
      if (t) {
        e.context.fill(t);
      }
      if (r) {
        e.context.stroke(r);
      }
      break;
    case "polyline":
      W = i.getAttribute("points");
      C = W.match(/-?\d+/g).map((z) => parseInt(z, 10));
      e.context.poly(C, false);
      if (r) {
        e.context.stroke(r);
      }
      break;
    case "g":
    case "svg":
      break;
    default: {
      warn(`[SVG parser] <${i.nodeName}> elements unsupported`);
      break;
    }
  }
  if (d) {
    t = null;
  }
  for (let z = 0; z < a.length; z++) renderChildren(a[z], e, t, r);
}
var initSVGParser = __esm(() => {
  "use strict";

  initWarn();
  initGraphicsPath();
  initParseSVGDefinitions();
  initParseSVGFloatAttribute();
  initParseSVGStyle();
  initCheckForNestedPattern();
  initExtractSubpaths();
  __name(SVGParser, "SVGParser");
  __name(renderChildren, "renderChildren");
});
