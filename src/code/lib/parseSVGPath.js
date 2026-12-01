function parseSVGPath(i, e) {
  let t = parse(i);
  let r = [];
  let a = null;
  let s = 0;
  let o = 0;
  for (let d = 0; d < t.length; d++) {
    let c = t[d];
    let f = c[0];
    let l = c;
    switch (f) {
      case "M":
        s = l[1];
        o = l[2];
        e.moveTo(s, o);
        break;
      case "m":
        s += l[1];
        o += l[2];
        e.moveTo(s, o);
        break;
      case "H":
        s = l[1];
        e.lineTo(s, o);
        break;
      case "h":
        s += l[1];
        e.lineTo(s, o);
        break;
      case "V":
        o = l[1];
        e.lineTo(s, o);
        break;
      case "v":
        o += l[1];
        e.lineTo(s, o);
        break;
      case "L":
        s = l[1];
        o = l[2];
        e.lineTo(s, o);
        break;
      case "l":
        s += l[1];
        o += l[2];
        e.lineTo(s, o);
        break;
      case "C":
        s = l[5];
        o = l[6];
        e.bezierCurveTo(l[1], l[2], l[3], l[4], s, o);
        break;
      case "c":
        e.bezierCurveTo(s + l[1], o + l[2], s + l[3], o + l[4], s + l[5], o + l[6]);
        s += l[5];
        o += l[6];
        break;
      case "S":
        s = l[3];
        o = l[4];
        e.bezierCurveToShort(l[1], l[2], s, o);
        break;
      case "s":
        e.bezierCurveToShort(s + l[1], o + l[2], s + l[3], o + l[4]);
        s += l[3];
        o += l[4];
        break;
      case "Q":
        s = l[3];
        o = l[4];
        e.quadraticCurveTo(l[1], l[2], s, o);
        break;
      case "q":
        e.quadraticCurveTo(s + l[1], o + l[2], s + l[3], o + l[4]);
        s += l[3];
        o += l[4];
        break;
      case "T":
        s = l[1];
        o = l[2];
        e.quadraticCurveToShort(s, o);
        break;
      case "t":
        s += l[1];
        o += l[2];
        e.quadraticCurveToShort(s, o);
        break;
      case "A":
        s = l[6];
        o = l[7];
        e.arcToSvg(l[1], l[2], l[3], l[4], l[5], s, o);
        break;
      case "a":
        s += l[6];
        o += l[7];
        e.arcToSvg(l[1], l[2], l[3], l[4], l[5], s, o);
        break;
      case "Z":
      case "z":
        e.closePath();
        if (r.length > 0) {
          a = r.pop();
          if (a) {
            s = a.startX;
            o = a.startY;
          } else {
            s = 0;
            o = 0;
          }
        }
        a = null;
        break;
      default:
        warn(`Unknown SVG path command: ${f}`);
    }
    if (f !== "Z" && f !== "z" && a === null) {
      a = { startX: s, startY: o };
      r.push(a);
    }
  }
  return e;
}
var initParseSVGPath = __esm(() => {
  "use strict";

  initParse();
  initWarn();
  __name(parseSVGPath, "parseSVGPath");
});
