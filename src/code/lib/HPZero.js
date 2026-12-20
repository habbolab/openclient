var HPZero = Object.freeze(new HPoint(0, 0));
var defaultHintingState = { cvCutIn: 17 / 16, deltaBase: 9, deltaShift: 0.125, loop: 1, minDis: 1, autoFlip: true };
function HintingState(env, prog) {
  switch (((this.env = env), (this.stack = []), (this.prog = prog), env)) {
    case "glyf":
      this.zp0 = this.zp1 = this.zp2 = 1;
      this.rp0 = this.rp1 = this.rp2 = 0;
    case "prep":
      this.fv = this.pv = this.dpv = xUnitVector;
      this.round = roundToGrid;
  }
}
__name(HintingState, "State");
Hinting.prototype.exec = function (i, e) {
  if (typeof e != "number") throw new Error("Point size is not a number!");
  if (!(this._errorState > 2)) {
    var font = this.font;
    var r = this._prepState;
    if (!r || r.ppem !== e) {
      var a = this._fpgmState;
      if (!a) {
        HintingState.prototype = defaultHintingState;
        a = this._fpgmState = new HintingState("fpgm", font.tables.fpgm);
        a.funcs = [];
        a.font = font;
        if (exports.DEBUG) {
          a.step = -1;
        }
        try {
          exec(a);
        } catch {
          this._errorState = 3;
          return;
        }
      }
      HintingState.prototype = a;
      r = this._prepState = new HintingState("prep", font.tables.prep);
      r.ppem = e;
      var cvt = font.tables.cvt;
      if (cvt)
        for (var o = (r.cvt = new Array(cvt.length)), d = e / font.unitsPerEm, c = 0; c < cvt.length; c++)
          o[c] = cvt[c] * d;
      else r.cvt = [];
      if (exports.DEBUG) {
        r.step = -1;
      }
      try {
        exec(r);
      } catch {
        this._errorState < 2;
        this._errorState = 2;
      }
    }
    if (!(this._errorState > 1))
      try {
        return execGlyph(i, r);
      } catch {
        this._errorState < 1;
        this._errorState = 1;
        return;
      }
  }
};
execGlyph = __name(function (i, e) {
  var t = e.ppem / e.font.unitsPerEm;
  var r = t;
  var components = i.components;
  var s;
  var o;
  var d;
  HintingState.prototype = e;
  if (!components) {
    d = new HintingState("glyf", i.instructions);
    if (exports.DEBUG) {
      d.step = -1;
    }
    execComponent(i, d, t, r);
    o = d.gZone;
  } else {
    var font = e.font;
    o = [];
    s = [];
    for (var f = 0; f < components.length; f++) {
      var l = components[f];
      var b = font.glyphs.get(l.glyphIndex);
      d = new HintingState("glyf", b.instructions);
      if (exports.DEBUG) {
        d.step = -1;
      }
      execComponent(b, d, t, r);
      for (
        var _ = Math.round(l.dx * t), u = Math.round(l.dy * r), p = d.gZone, m = d.contours, v = 0;
        v < p.length;
        v++
      ) {
        var w = p[v];
        w.xTouched = w.yTouched = false;
        w.xo = w.x = w.x + _;
        w.yo = w.y = w.y + u;
      }
      var I = o.length;
      o.push.apply(o, p);
      for (var C = 0; C < m.length; C++) s.push(m[C] + I);
    }
    if (i.instructions && !d.inhibitGridFit) {
      d = new HintingState("glyf", i.instructions);
      d.gZone = d.z0 = d.z1 = d.z2 = o;
      d.contours = s;
      o.push(new HPoint(0, 0), new HPoint(Math.round(i.advanceWidth * t), 0));
      if (exports.DEBUG) {
        d.step = -1;
      }
      exec(d);
      o.length -= 2;
    }
  }
  return o;
}, "execGlyph");
execComponent = __name(function (i, e, t, r) {
  for (
    var points = i.points || [],
      length = points.length,
      o = (e.gZone = e.z0 = e.z1 = e.z2 = []),
      d = (e.contours = []),
      c,
      f = 0;
    f < length;
    f++
  ) {
    c = points[f];
    o[f] = new HPoint(c.x * t, c.y * r, c.lastPointOfContour, c.onCurve);
  }
  for (var l, b, _ = 0; _ < length; _++) {
    c = o[_];
    if (!l) {
      l = c;
      d.push(_);
    }
    if (c.lastPointOfContour) {
      c.nextPointOnContour = l;
      l.prevPointOnContour = c;
      l = void 0;
    } else {
      b = o[_ + 1];
      c.nextPointOnContour = b;
      b.prevPointOnContour = c;
    }
  }
  if (!e.inhibitGridFit) {
    if (exports.DEBUG) for (var u = 0; u < length; u++);
    o.push(new HPoint(0, 0), new HPoint(Math.round(i.advanceWidth * t), 0));
    exec(e);
    o.length -= 2;
    if (exports.DEBUG) for (var p = 0; p < length; p++);
  }
}, "execComponent");
exec = __name(function (i) {
  var prog = i.prog;
  if (prog) {
    var length = prog.length;
    var r;
    for (i.ip = 0; i.ip < length; i.ip++) {
      if (exports.DEBUG) {
        i.step++;
      }
      r = instructionTable[prog[i.ip]];
      if (!r) throw new Error("unknown instruction: 0x" + Number(prog[i.ip]).toString(16));
      r(i);
    }
  }
}, "exec");
function initTZone(i) {
  for (var e = (i.tZone = new Array(i.gZone.length)), t = 0; t < e.length; t++) e[t] = new HPoint(0, 0);
}
__name(initTZone, "initTZone");
function skip(i, e) {
  var prog = i.prog;
  var r = i.ip;
  var a = 1;
  var s;
  do
    if (((s = prog[++r]), s === 88)) a++;
    else if (s === 89) a--;
    else if (s === 64) r += prog[r + 1] + 1;
    else if (s === 65) r += 2 * prog[r + 1] + 1;
    else if (s >= 176 && s <= 183) r += s - 176 + 1;
    else if (s >= 184 && s <= 191) r += (s - 184 + 1) * 2;
    else if (e && a === 1 && s === 27) break;
  while (a > 0);
  i.ip = r;
}
__name(skip, "skip");
function SVTCA(i, e) {
  exports.DEBUG;
  e.fv = e.pv = e.dpv = i;
}
__name(SVTCA, "SVTCA");
function SPVTCA(i, e) {
  exports.DEBUG;
  e.pv = e.dpv = i;
}
__name(SPVTCA, "SPVTCA");
function SFVTCA(i, e) {
  exports.DEBUG;
  e.fv = i;
}
__name(SFVTCA, "SFVTCA");
function SPVTL(i, e) {
  var stack = e.stack;
  var r = stack.pop();
  var a = stack.pop();
  var s = e.z2[r];
  var o = e.z1[a];
  exports.DEBUG;
  var d;
  var c;
  if (i) {
    d = s.y - o.y;
    c = o.x - s.x;
  } else {
    d = o.x - s.x;
    c = o.y - s.y;
  }
  e.pv = e.dpv = getUnitVector(d, c);
}
__name(SPVTL, "SPVTL");
function SFVTL(i, e) {
  var stack = e.stack;
  var r = stack.pop();
  var a = stack.pop();
  var s = e.z2[r];
  var o = e.z1[a];
  exports.DEBUG;
  var d;
  var c;
  if (i) {
    d = s.y - o.y;
    c = o.x - s.x;
  } else {
    d = o.x - s.x;
    c = o.y - s.y;
  }
  e.fv = getUnitVector(d, c);
}
__name(SFVTL, "SFVTL");
function SPVFS(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  i.pv = i.dpv = getUnitVector(r, t);
}
__name(SPVFS, "SPVFS");
function SFVFS(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  i.fv = getUnitVector(r, t);
}
__name(SFVFS, "SFVFS");
function GPV(i) {
  var stack = i.stack;
  var t = i.pv;
  exports.DEBUG;
  stack.push(t.x * 16384);
  stack.push(t.y * 16384);
}
__name(GPV, "GPV");
function GFV(i) {
  var stack = i.stack;
  var t = i.fv;
  exports.DEBUG;
  stack.push(t.x * 16384);
  stack.push(t.y * 16384);
}
__name(GFV, "GFV");
function SFVTPV(i) {
  i.fv = i.pv;
  exports.DEBUG;
}
__name(SFVTPV, "SFVTPV");
function ISECT(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  var a = stack.pop();
  var s = stack.pop();
  var o = stack.pop();
  var d = i.z0;
  var c = i.z1;
  var f = d[t];
  var l = d[r];
  var b = c[a];
  var _ = c[s];
  var u = i.z2[o];
  exports.DEBUG;
  var p = f.x;
  var m = f.y;
  var v = l.x;
  var w = l.y;
  var I = b.x;
  var C = b.y;
  var W = _.x;
  var T = _.y;
  var k = (p - v) * (C - T) - (m - w) * (I - W);
  var S = p * w - m * v;
  var V = I * T - C * W;
  u.x = (S * (I - W) - V * (p - v)) / k;
  u.y = (S * (C - T) - V * (m - w)) / k;
}
__name(ISECT, "ISECT");
function SRP0(i) {
  i.rp0 = i.stack.pop();
  exports.DEBUG;
}
__name(SRP0, "SRP0");
function SRP1(i) {
  i.rp1 = i.stack.pop();
  exports.DEBUG;
}
__name(SRP1, "SRP1");
function SRP2(i) {
  i.rp2 = i.stack.pop();
  exports.DEBUG;
}
__name(SRP2, "SRP2");
function SZP0(i) {
  var e = i.stack.pop();
  switch ((exports.DEBUG, (i.zp0 = e), e)) {
    case 0:
      if (!i.tZone) {
        initTZone(i);
      }
      i.z0 = i.tZone;
      break;
    case 1:
      i.z0 = i.gZone;
      break;
    default:
      throw new Error("Invalid zone pointer");
  }
}
__name(SZP0, "SZP0");
function SZP1(i) {
  var e = i.stack.pop();
  switch ((exports.DEBUG, (i.zp1 = e), e)) {
    case 0:
      if (!i.tZone) {
        initTZone(i);
      }
      i.z1 = i.tZone;
      break;
    case 1:
      i.z1 = i.gZone;
      break;
    default:
      throw new Error("Invalid zone pointer");
  }
}
__name(SZP1, "SZP1");
function SZP2(i) {
  var e = i.stack.pop();
  switch ((exports.DEBUG, (i.zp2 = e), e)) {
    case 0:
      if (!i.tZone) {
        initTZone(i);
      }
      i.z2 = i.tZone;
      break;
    case 1:
      i.z2 = i.gZone;
      break;
    default:
      throw new Error("Invalid zone pointer");
  }
}
__name(SZP2, "SZP2");
function SZPS(i) {
  var e = i.stack.pop();
  switch ((exports.DEBUG, (i.zp0 = i.zp1 = i.zp2 = e), e)) {
    case 0:
      if (!i.tZone) {
        initTZone(i);
      }
      i.z0 = i.z1 = i.z2 = i.tZone;
      break;
    case 1:
      i.z0 = i.z1 = i.z2 = i.gZone;
      break;
    default:
      throw new Error("Invalid zone pointer");
  }
}
__name(SZPS, "SZPS");
function SLOOP(i) {
  i.loop = i.stack.pop();
  exports.DEBUG;
}
__name(SLOOP, "SLOOP");
function RTG(i) {
  exports.DEBUG;
  i.round = roundToGrid;
}
__name(RTG, "RTG");
function RTHG(i) {
  exports.DEBUG;
  i.round = roundToHalfGrid;
}
__name(RTHG, "RTHG");
function SMD(i) {
  var e = i.stack.pop();
  exports.DEBUG;
  i.minDis = e / 64;
}
__name(SMD, "SMD");
function ELSE(i) {
  exports.DEBUG;
  skip(i, false);
}
__name(ELSE, "ELSE");
function JMPR(i) {
  var e = i.stack.pop();
  exports.DEBUG;
  i.ip += e - 1;
}
__name(JMPR, "JMPR");
function SCVTCI(i) {
  var e = i.stack.pop();
  exports.DEBUG;
  i.cvCutIn = e / 64;
}
__name(SCVTCI, "SCVTCI");
function DUP(i) {
  var stack = i.stack;
  exports.DEBUG;
  stack.push(stack[stack.length - 1]);
}
__name(DUP, "DUP");
function POP(i) {
  exports.DEBUG;
  i.stack.pop();
}
__name(POP, "POP");
function CLEAR(i) {
  exports.DEBUG;
  i.stack.length = 0;
}
__name(CLEAR, "CLEAR");
function SWAP(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(t);
  stack.push(r);
}
__name(SWAP, "SWAP");
function DEPTH(i) {
  var stack = i.stack;
  exports.DEBUG;
  stack.push(stack.length);
}
__name(DEPTH, "DEPTH");
function LOOPCALL(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  var a = i.ip;
  var prog = i.prog;
  i.prog = i.funcs[t];
  for (var o = 0; o < r; o++) {
    exec(i);
    exports.DEBUG;
  }
  i.ip = a;
  i.prog = prog;
}
__name(LOOPCALL, "LOOPCALL");
function CALL(i) {
  var e = i.stack.pop();
  exports.DEBUG;
  var t = i.ip;
  var prog = i.prog;
  i.prog = i.funcs[e];
  exec(i);
  i.ip = t;
  i.prog = prog;
  exports.DEBUG;
}
__name(CALL, "CALL");
function CINDEX(i) {
  var stack = i.stack;
  var t = stack.pop();
  exports.DEBUG;
  stack.push(stack[stack.length - t]);
}
__name(CINDEX, "CINDEX");
function MINDEX(i) {
  var stack = i.stack;
  var t = stack.pop();
  exports.DEBUG;
  stack.push(stack.splice(stack.length - t, 1)[0]);
}
__name(MINDEX, "MINDEX");
function FDEF(i) {
  if (i.env !== "fpgm") throw new Error("FDEF not allowed here");
  var stack = i.stack;
  var prog = i.prog;
  var r = i.ip;
  var a = stack.pop();
  var s = r;
  for (exports.DEBUG; prog[++r] !== 45;);
  i.ip = r;
  i.funcs[a] = prog.slice(s + 1, r);
}
__name(FDEF, "FDEF");
function MDAP(i, e) {
  var t = e.stack.pop();
  var r = e.z0[t];
  var a = e.fv;
  var s = e.pv;
  exports.DEBUG;
  var o = s.distance(r, HPZero);
  if (i) {
    o = e.round(o);
  }
  a.setRelative(r, HPZero, o, s);
  a.touch(r);
  e.rp0 = e.rp1 = t;
}
__name(MDAP, "MDAP");
function IUP(i, e) {
  var t = e.z2;
  var r = t.length - 2;
  var a;
  var s;
  var o;
  exports.DEBUG;
  for (var d = 0; d < r; d++) {
    a = t[d];
    !i.touched(a) &&
      ((s = a.prevTouched(i)),
      s !== a &&
        ((o = a.nextTouched(i)),
        s === o && i.setRelative(a, a, i.distance(s, s, false, true), i, true),
        i.interpolate(a, s, o, i)));
  }
}
__name(IUP, "IUP");
function SHP(i, e) {
  for (
    var stack = e.stack, r = i ? e.rp1 : e.rp2, a = (i ? e.z0 : e.z1)[r], s = e.fv, o = e.pv, d = e.loop, c = e.z2;
    d--;
  ) {
    var f = stack.pop();
    var l = c[f];
    var b = o.distance(a, a, false, true);
    s.setRelative(l, l, b, o);
    s.touch(l);
    exports.DEBUG;
  }
  e.loop = 1;
}
__name(SHP, "SHP");
function SHC(i, e) {
  var stack = e.stack;
  var r = i ? e.rp1 : e.rp2;
  var a = (i ? e.z0 : e.z1)[r];
  var s = e.fv;
  var o = e.pv;
  var d = stack.pop();
  var c = e.z2[e.contours[d]];
  var f = c;
  exports.DEBUG;
  var l = o.distance(a, a, false, true);
  do {
    if (f !== a) {
      s.setRelative(f, f, l, o);
    }
    f = f.nextPointOnContour;
  } while (f !== c);
}
__name(SHC, "SHC");
function SHZ(i, e) {
  var stack = e.stack;
  var r = i ? e.rp1 : e.rp2;
  var a = (i ? e.z0 : e.z1)[r];
  var s = e.fv;
  var o = e.pv;
  var d = stack.pop();
  exports.DEBUG;
  var c;
  switch (d) {
    case 0:
      c = e.tZone;
      break;
    case 1:
      c = e.gZone;
      break;
    default:
      throw new Error("Invalid zone");
  }
  for (var f, l = o.distance(a, a, false, true), b = c.length - 2, _ = 0; _ < b; _++) {
    f = c[_];
    s.setRelative(f, f, l, o);
  }
}
__name(SHZ, "SHZ");
function SHPIX(i) {
  for (var stack = i.stack, t = i.loop, r = i.fv, a = stack.pop() / 64, s = i.z2; t--;) {
    var o = stack.pop();
    var d = s[o];
    exports.DEBUG;
    r.setRelative(d, d, a);
    r.touch(d);
  }
  i.loop = 1;
}
__name(SHPIX, "SHPIX");
function IP_(i) {
  for (
    var stack = i.stack,
      rp1 = i.rp1,
      rp2 = i.rp2,
      a = i.loop,
      s = i.z0[rp1],
      o = i.z1[rp2],
      d = i.fv,
      dpv = i.dpv,
      f = i.z2;
    a--;
  ) {
    var l = stack.pop();
    var b = f[l];
    exports.DEBUG;
    d.interpolate(b, s, o, dpv);
    d.touch(b);
  }
  i.loop = 1;
}
__name(IP_, "IP");
function MSIRP(i, e) {
  var stack = e.stack;
  var r = stack.pop() / 64;
  var a = stack.pop();
  var s = e.z1[a];
  var o = e.z0[e.rp0];
  var d = e.fv;
  var c = e.pv;
  d.setRelative(s, o, r, c);
  d.touch(s);
  exports.DEBUG;
  e.rp1 = e.rp0;
  e.rp2 = a;
  if (i) {
    e.rp0 = a;
  }
}
__name(MSIRP, "MSIRP");
function ALIGNRP(i) {
  for (var stack = i.stack, rp0 = i.rp0, r = i.z0[rp0], a = i.loop, s = i.fv, o = i.pv, d = i.z1; a--;) {
    var c = stack.pop();
    var f = d[c];
    exports.DEBUG;
    s.setRelative(f, r, 0, o);
    s.touch(f);
  }
  i.loop = 1;
}
__name(ALIGNRP, "ALIGNRP");
function RTDG(i) {
  exports.DEBUG;
  i.round = roundToDoubleGrid;
}
__name(RTDG, "RTDG");
function MIAP(i, e) {
  var stack = e.stack;
  var r = stack.pop();
  var a = stack.pop();
  var s = e.z0[a];
  var o = e.fv;
  var d = e.pv;
  var c = e.cvt[r];
  exports.DEBUG;
  var f = d.distance(s, HPZero);
  if (i) {
    if (Math.abs(f - c) < e.cvCutIn) {
      f = c;
    }
    f = e.round(f);
  }
  o.setRelative(s, HPZero, f, d);
  if (e.zp0 === 0) {
    s.xo = s.x;
    s.yo = s.y;
  }
  o.touch(s);
  e.rp0 = e.rp1 = a;
}
__name(MIAP, "MIAP");
function NPUSHB(i) {
  var prog = i.prog;
  var t = i.ip;
  var stack = i.stack;
  var a = prog[++t];
  exports.DEBUG;
  for (var s = 0; s < a; s++) stack.push(prog[++t]);
  i.ip = t;
}
__name(NPUSHB, "NPUSHB");
function NPUSHW(i) {
  var e = i.ip;
  var prog = i.prog;
  var stack = i.stack;
  var a = prog[++e];
  exports.DEBUG;
  for (var s = 0; s < a; s++) {
    var o = (prog[++e] << 8) | prog[++e];
    if (o & 32768) {
      o = -((o ^ 65535) + 1);
    }
    stack.push(o);
  }
  i.ip = e;
}
__name(NPUSHW, "NPUSHW");
function WS_(i) {
  var stack = i.stack;
  var t = i.store;
  if (!t) {
    t = i.store = [];
  }
  var r = stack.pop();
  var a = stack.pop();
  exports.DEBUG;
  t[a] = r;
}
__name(WS_, "WS");
function RS_(i) {
  var stack = i.stack;
  var store = i.store;
  var r = stack.pop();
  exports.DEBUG;
  var a = (store && store[r]) || 0;
  stack.push(a);
}
__name(RS_, "RS");
function WCVTP(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  i.cvt[r] = t / 64;
}
__name(WCVTP, "WCVTP");
function RCVT(i) {
  var stack = i.stack;
  var t = stack.pop();
  exports.DEBUG;
  stack.push(i.cvt[t] * 64);
}
__name(RCVT, "RCVT");
function GC_(i, e) {
  var stack = e.stack;
  var r = stack.pop();
  var a = e.z2[r];
  exports.DEBUG;
  stack.push(e.dpv.distance(a, HPZero, i, false) * 64);
}
__name(GC_, "GC");
function MD_(i, e) {
  var stack = e.stack;
  var r = stack.pop();
  var a = stack.pop();
  var s = e.z1[r];
  var o = e.z0[a];
  var d = e.dpv.distance(o, s, i, i);
  exports.DEBUG;
  e.stack.push(Math.round(d * 64));
}
__name(MD_, "MD");
function MPPEM(i) {
  exports.DEBUG;
  i.stack.push(i.ppem);
}
__name(MPPEM, "MPPEM");
function FLIPON(i) {
  exports.DEBUG;
  i.autoFlip = true;
}
__name(FLIPON, "FLIPON");
function LT_(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(r < t ? 1 : 0);
}
__name(LT_, "LT");
function LTEQ(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(r <= t ? 1 : 0);
}
__name(LTEQ, "LTEQ");
function GT_(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(r > t ? 1 : 0);
}
__name(GT_, "GT");
function GTEQ(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(r >= t ? 1 : 0);
}
__name(GTEQ, "GTEQ");
function EQ_(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(t === r ? 1 : 0);
}
__name(EQ_, "EQ");
function NEQ(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(t !== r ? 1 : 0);
}
__name(NEQ, "NEQ");
function ODD(i) {
  var stack = i.stack;
  var t = stack.pop();
  exports.DEBUG;
  stack.push(Math.trunc(t) % 2 ? 1 : 0);
}
__name(ODD, "ODD");
function EVEN(i) {
  var stack = i.stack;
  var t = stack.pop();
  exports.DEBUG;
  stack.push(Math.trunc(t) % 2 ? 0 : 1);
}
__name(EVEN, "EVEN");
function IF_(i) {
  var e = i.stack.pop();
  exports.DEBUG;
  if (!e) {
    skip(i, true);
    exports.DEBUG;
  }
}
__name(IF_, "IF");
function EIF(i) {
  exports.DEBUG;
}
__name(EIF, "EIF");
function AND(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(t && r ? 1 : 0);
}
__name(AND, "AND");
function OR_(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(t || r ? 1 : 0);
}
__name(OR_, "OR");
function NOT(i) {
  var stack = i.stack;
  var t = stack.pop();
  exports.DEBUG;
  stack.push(t ? 0 : 1);
}
__name(NOT, "NOT");
function DELTAP123(i, e) {
  var stack = e.stack;
  var r = stack.pop();
  var a = e.fv;
  var s = e.pv;
  var ppem = e.ppem;
  var d = e.deltaBase + (i - 1) * 16;
  var deltaShift = e.deltaShift;
  var f = e.z0;
  exports.DEBUG;
  for (var l = 0; l < r; l++) {
    var b = stack.pop();
    var _ = stack.pop();
    var u = d + ((_ & 240) >> 4);
    if (u === ppem) {
      var p = (_ & 15) - 8;
      if (p >= 0) {
        p++;
      }
      exports.DEBUG;
      var m = f[b];
      a.setRelative(m, m, p * deltaShift, s);
    }
  }
}
__name(DELTAP123, "DELTAP123");
function SDB(i) {
  var stack = i.stack;
  var t = stack.pop();
  exports.DEBUG;
  i.deltaBase = t;
}
__name(SDB, "SDB");
function SDS(i) {
  var stack = i.stack;
  var t = stack.pop();
  exports.DEBUG;
  i.deltaShift = Math.pow(0.5, t);
}
__name(SDS, "SDS");
function ADD(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(r + t);
}
__name(ADD, "ADD");
function SUB(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(r - t);
}
__name(SUB, "SUB");
function DIV(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push((r * 64) / t);
}
__name(DIV, "DIV");
function MUL(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push((r * t) / 64);
}
__name(MUL, "MUL");
function ABS(i) {
  var stack = i.stack;
  var t = stack.pop();
  exports.DEBUG;
  stack.push(Math.abs(t));
}
__name(ABS, "ABS");
function NEG(i) {
  var stack = i.stack;
  var t = stack.pop();
  exports.DEBUG;
  stack.push(-t);
}
__name(NEG, "NEG");
function FLOOR(i) {
  var stack = i.stack;
  var t = stack.pop();
  exports.DEBUG;
  stack.push(Math.floor(t / 64) * 64);
}
__name(FLOOR, "FLOOR");
function CEILING(i) {
  var stack = i.stack;
  var t = stack.pop();
  exports.DEBUG;
  stack.push(Math.ceil(t / 64) * 64);
}
__name(CEILING, "CEILING");
function ROUND(i, e) {
  var stack = e.stack;
  var r = stack.pop();
  exports.DEBUG;
  stack.push(e.round(r / 64) * 64);
}
__name(ROUND, "ROUND");
function WCVTF(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  i.cvt[r] = (t * i.ppem) / i.font.unitsPerEm;
}
__name(WCVTF, "WCVTF");
function DELTAC123(i, e) {
  var stack = e.stack;
  var r = stack.pop();
  var ppem = e.ppem;
  var s = e.deltaBase + (i - 1) * 16;
  var deltaShift = e.deltaShift;
  exports.DEBUG;
  for (var d = 0; d < r; d++) {
    var c = stack.pop();
    var f = stack.pop();
    var l = s + ((f & 240) >> 4);
    if (l === ppem) {
      var b = (f & 15) - 8;
      if (b >= 0) {
        b++;
      }
      var _ = b * deltaShift;
      exports.DEBUG;
      e.cvt[c] += _;
    }
  }
}
__name(DELTAC123, "DELTAC123");
function SROUND(i) {
  var e = i.stack.pop();
  exports.DEBUG;
  i.round = roundSuper;
  var t;
  switch (e & 192) {
    case 0:
      t = 0.5;
      break;
    case 64:
      t = 1;
      break;
    case 128:
      t = 2;
      break;
    default:
      throw new Error("invalid SROUND value");
  }
  switch (((i.srPeriod = t), e & 48)) {
    case 0:
      i.srPhase = 0;
      break;
    case 16:
      i.srPhase = 0.25 * t;
      break;
    case 32:
      i.srPhase = 0.5 * t;
      break;
    case 48:
      i.srPhase = 0.75 * t;
      break;
    default:
      throw new Error("invalid SROUND value");
  }
  e &= 15;
  if (e === 0) {
    i.srThreshold = 0;
  } else {
    i.srThreshold = (e / 8 - 0.5) * t;
  }
}
__name(SROUND, "SROUND");
function S45ROUND(i) {
  var e = i.stack.pop();
  exports.DEBUG;
  i.round = roundSuper;
  var t;
  switch (e & 192) {
    case 0:
      t = Math.sqrt(2) / 2;
      break;
    case 64:
      t = Math.sqrt(2);
      break;
    case 128:
      t = 2 * Math.sqrt(2);
      break;
    default:
      throw new Error("invalid S45ROUND value");
  }
  switch (((i.srPeriod = t), e & 48)) {
    case 0:
      i.srPhase = 0;
      break;
    case 16:
      i.srPhase = 0.25 * t;
      break;
    case 32:
      i.srPhase = 0.5 * t;
      break;
    case 48:
      i.srPhase = 0.75 * t;
      break;
    default:
      throw new Error("invalid S45ROUND value");
  }
  e &= 15;
  if (e === 0) {
    i.srThreshold = 0;
  } else {
    i.srThreshold = (e / 8 - 0.5) * t;
  }
}
__name(S45ROUND, "S45ROUND");
function ROFF(i) {
  exports.DEBUG;
  i.round = roundOff;
}
__name(ROFF, "ROFF");
function RUTG(i) {
  exports.DEBUG;
  i.round = roundUpToGrid;
}
__name(RUTG, "RUTG");
function RDTG(i) {
  exports.DEBUG;
  i.round = roundDownToGrid;
}
__name(RDTG, "RDTG");
function SCANCTRL(i) {
  var e = i.stack.pop();
  exports.DEBUG;
}
__name(SCANCTRL, "SCANCTRL");
function SDPVTL(i, e) {
  var stack = e.stack;
  var r = stack.pop();
  var a = stack.pop();
  var s = e.z2[r];
  var o = e.z1[a];
  exports.DEBUG;
  var d;
  var c;
  if (i) {
    d = s.y - o.y;
    c = o.x - s.x;
  } else {
    d = o.x - s.x;
    c = o.y - s.y;
  }
  e.dpv = getUnitVector(d, c);
}
__name(SDPVTL, "SDPVTL");
function GETINFO(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = 0;
  exports.DEBUG;
  if (t & 1) {
    r = 35;
  }
  if (t & 32) {
    r |= 4096;
  }
  stack.push(r);
}
__name(GETINFO, "GETINFO");
function ROLL(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  var a = stack.pop();
  exports.DEBUG;
  stack.push(r);
  stack.push(t);
  stack.push(a);
}
__name(ROLL, "ROLL");
function MAX(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(Math.max(r, t));
}
__name(MAX, "MAX");
function MIN(i) {
  var stack = i.stack;
  var t = stack.pop();
  var r = stack.pop();
  exports.DEBUG;
  stack.push(Math.min(r, t));
}
__name(MIN, "MIN");
function SCANTYPE(i) {
  var e = i.stack.pop();
  exports.DEBUG;
}
__name(SCANTYPE, "SCANTYPE");
function INSTCTRL(i) {
  var e = i.stack.pop();
  var t = i.stack.pop();
  switch ((exports.DEBUG, e)) {
    case 1:
      i.inhibitGridFit = !!t;
      return;
    case 2:
      i.ignoreCvt = !!t;
      return;
    default:
      throw new Error("invalid INSTCTRL[] selector");
  }
}
__name(INSTCTRL, "INSTCTRL");
function PUSHB(i, e) {
  var stack = e.stack;
  var prog = e.prog;
  var a = e.ip;
  exports.DEBUG;
  for (var s = 0; s < i; s++) stack.push(prog[++a]);
  e.ip = a;
}
__name(PUSHB, "PUSHB");
function PUSHW(i, e) {
  var t = e.ip;
  var prog = e.prog;
  var stack = e.stack;
  exports.DEBUG;
  for (var s = 0; s < i; s++) {
    var o = (prog[++t] << 8) | prog[++t];
    if (o & 32768) {
      o = -((o ^ 65535) + 1);
    }
    stack.push(o);
  }
  e.ip = t;
}
__name(PUSHW, "PUSHW");
function MDRP_MIRP(i, e, t, r, a, s) {
  var stack = s.stack;
  var d = i && stack.pop();
  var c = stack.pop();
  var rp0 = s.rp0;
  var l = s.z0[rp0];
  var b = s.z1[c];
  var minDis = s.minDis;
  var u = s.fv;
  var dpv = s.dpv;
  var m;
  var v;
  var w;
  var I;
  v = m = dpv.distance(b, l, true, true);
  w = v >= 0 ? 1 : -1;
  v = Math.abs(v);
  if (i) {
    I = s.cvt[d];
    if (r && Math.abs(v - I) < s.cvCutIn) {
      v = I;
    }
  }
  if (t && v < minDis) {
    v = minDis;
  }
  if (r) {
    v = s.round(v);
  }
  u.setRelative(b, l, w * v, dpv);
  u.touch(b);
  exports.DEBUG;
  s.rp1 = s.rp0;
  s.rp2 = c;
  if (e) {
    s.rp0 = c;
  }
}
__name(MDRP_MIRP, "MDRP_MIRP");
instructionTable = [
  SVTCA.bind(void 0, yUnitVector),
  SVTCA.bind(void 0, xUnitVector),
  SPVTCA.bind(void 0, yUnitVector),
  SPVTCA.bind(void 0, xUnitVector),
  SFVTCA.bind(void 0, yUnitVector),
  SFVTCA.bind(void 0, xUnitVector),
  SPVTL.bind(void 0, 0),
  SPVTL.bind(void 0, 1),
  SFVTL.bind(void 0, 0),
  SFVTL.bind(void 0, 1),
  SPVFS,
  SFVFS,
  GPV,
  GFV,
  SFVTPV,
  ISECT,
  SRP0,
  SRP1,
  SRP2,
  SZP0,
  SZP1,
  SZP2,
  SZPS,
  SLOOP,
  RTG,
  RTHG,
  SMD,
  ELSE,
  JMPR,
  SCVTCI,
  void 0,
  void 0,
  DUP,
  POP,
  CLEAR,
  SWAP,
  DEPTH,
  CINDEX,
  MINDEX,
  void 0,
  void 0,
  void 0,
  LOOPCALL,
  CALL,
  FDEF,
  void 0,
  MDAP.bind(void 0, 0),
  MDAP.bind(void 0, 1),
  IUP.bind(void 0, yUnitVector),
  IUP.bind(void 0, xUnitVector),
  SHP.bind(void 0, 0),
  SHP.bind(void 0, 1),
  SHC.bind(void 0, 0),
  SHC.bind(void 0, 1),
  SHZ.bind(void 0, 0),
  SHZ.bind(void 0, 1),
  SHPIX,
  IP_,
  MSIRP.bind(void 0, 0),
  MSIRP.bind(void 0, 1),
  ALIGNRP,
  RTDG,
  MIAP.bind(void 0, 0),
  MIAP.bind(void 0, 1),
  NPUSHB,
  NPUSHW,
  WS_,
  RS_,
  WCVTP,
  RCVT,
  GC_.bind(void 0, 0),
  GC_.bind(void 0, 1),
  void 0,
  MD_.bind(void 0, 0),
  MD_.bind(void 0, 1),
  MPPEM,
  void 0,
  FLIPON,
  void 0,
  void 0,
  LT_,
  LTEQ,
  GT_,
  GTEQ,
  EQ_,
  NEQ,
  ODD,
  EVEN,
  IF_,
  EIF,
  AND,
  OR_,
  NOT,
  DELTAP123.bind(void 0, 1),
  SDB,
  SDS,
  ADD,
  SUB,
  DIV,
  MUL,
  ABS,
  NEG,
  FLOOR,
  CEILING,
  ROUND.bind(void 0, 0),
  ROUND.bind(void 0, 1),
  ROUND.bind(void 0, 2),
  ROUND.bind(void 0, 3),
  void 0,
  void 0,
  void 0,
  void 0,
  WCVTF,
  DELTAP123.bind(void 0, 2),
  DELTAP123.bind(void 0, 3),
  DELTAC123.bind(void 0, 1),
  DELTAC123.bind(void 0, 2),
  DELTAC123.bind(void 0, 3),
  SROUND,
  S45ROUND,
  void 0,
  void 0,
  ROFF,
  void 0,
  RUTG,
  RDTG,
  POP,
  POP,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  SCANCTRL,
  SDPVTL.bind(void 0, 0),
  SDPVTL.bind(void 0, 1),
  GETINFO,
  void 0,
  ROLL,
  MAX,
  MIN,
  SCANTYPE,
  INSTCTRL,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  PUSHB.bind(void 0, 1),
  PUSHB.bind(void 0, 2),
  PUSHB.bind(void 0, 3),
  PUSHB.bind(void 0, 4),
  PUSHB.bind(void 0, 5),
  PUSHB.bind(void 0, 6),
  PUSHB.bind(void 0, 7),
  PUSHB.bind(void 0, 8),
  PUSHW.bind(void 0, 1),
  PUSHW.bind(void 0, 2),
  PUSHW.bind(void 0, 3),
  PUSHW.bind(void 0, 4),
  PUSHW.bind(void 0, 5),
  PUSHW.bind(void 0, 6),
  PUSHW.bind(void 0, 7),
  PUSHW.bind(void 0, 8),
  MDRP_MIRP.bind(void 0, 0, 0, 0, 0, 0),
  MDRP_MIRP.bind(void 0, 0, 0, 0, 0, 1),
  MDRP_MIRP.bind(void 0, 0, 0, 0, 0, 2),
  MDRP_MIRP.bind(void 0, 0, 0, 0, 0, 3),
  MDRP_MIRP.bind(void 0, 0, 0, 0, 1, 0),
  MDRP_MIRP.bind(void 0, 0, 0, 0, 1, 1),
  MDRP_MIRP.bind(void 0, 0, 0, 0, 1, 2),
  MDRP_MIRP.bind(void 0, 0, 0, 0, 1, 3),
  MDRP_MIRP.bind(void 0, 0, 0, 1, 0, 0),
  MDRP_MIRP.bind(void 0, 0, 0, 1, 0, 1),
  MDRP_MIRP.bind(void 0, 0, 0, 1, 0, 2),
  MDRP_MIRP.bind(void 0, 0, 0, 1, 0, 3),
  MDRP_MIRP.bind(void 0, 0, 0, 1, 1, 0),
  MDRP_MIRP.bind(void 0, 0, 0, 1, 1, 1),
  MDRP_MIRP.bind(void 0, 0, 0, 1, 1, 2),
  MDRP_MIRP.bind(void 0, 0, 0, 1, 1, 3),
  MDRP_MIRP.bind(void 0, 0, 1, 0, 0, 0),
  MDRP_MIRP.bind(void 0, 0, 1, 0, 0, 1),
  MDRP_MIRP.bind(void 0, 0, 1, 0, 0, 2),
  MDRP_MIRP.bind(void 0, 0, 1, 0, 0, 3),
  MDRP_MIRP.bind(void 0, 0, 1, 0, 1, 0),
  MDRP_MIRP.bind(void 0, 0, 1, 0, 1, 1),
  MDRP_MIRP.bind(void 0, 0, 1, 0, 1, 2),
  MDRP_MIRP.bind(void 0, 0, 1, 0, 1, 3),
  MDRP_MIRP.bind(void 0, 0, 1, 1, 0, 0),
  MDRP_MIRP.bind(void 0, 0, 1, 1, 0, 1),
  MDRP_MIRP.bind(void 0, 0, 1, 1, 0, 2),
  MDRP_MIRP.bind(void 0, 0, 1, 1, 0, 3),
  MDRP_MIRP.bind(void 0, 0, 1, 1, 1, 0),
  MDRP_MIRP.bind(void 0, 0, 1, 1, 1, 1),
  MDRP_MIRP.bind(void 0, 0, 1, 1, 1, 2),
  MDRP_MIRP.bind(void 0, 0, 1, 1, 1, 3),
  MDRP_MIRP.bind(void 0, 1, 0, 0, 0, 0),
  MDRP_MIRP.bind(void 0, 1, 0, 0, 0, 1),
  MDRP_MIRP.bind(void 0, 1, 0, 0, 0, 2),
  MDRP_MIRP.bind(void 0, 1, 0, 0, 0, 3),
  MDRP_MIRP.bind(void 0, 1, 0, 0, 1, 0),
  MDRP_MIRP.bind(void 0, 1, 0, 0, 1, 1),
  MDRP_MIRP.bind(void 0, 1, 0, 0, 1, 2),
  MDRP_MIRP.bind(void 0, 1, 0, 0, 1, 3),
  MDRP_MIRP.bind(void 0, 1, 0, 1, 0, 0),
  MDRP_MIRP.bind(void 0, 1, 0, 1, 0, 1),
  MDRP_MIRP.bind(void 0, 1, 0, 1, 0, 2),
  MDRP_MIRP.bind(void 0, 1, 0, 1, 0, 3),
  MDRP_MIRP.bind(void 0, 1, 0, 1, 1, 0),
  MDRP_MIRP.bind(void 0, 1, 0, 1, 1, 1),
  MDRP_MIRP.bind(void 0, 1, 0, 1, 1, 2),
  MDRP_MIRP.bind(void 0, 1, 0, 1, 1, 3),
  MDRP_MIRP.bind(void 0, 1, 1, 0, 0, 0),
  MDRP_MIRP.bind(void 0, 1, 1, 0, 0, 1),
  MDRP_MIRP.bind(void 0, 1, 1, 0, 0, 2),
  MDRP_MIRP.bind(void 0, 1, 1, 0, 0, 3),
  MDRP_MIRP.bind(void 0, 1, 1, 0, 1, 0),
  MDRP_MIRP.bind(void 0, 1, 1, 0, 1, 1),
  MDRP_MIRP.bind(void 0, 1, 1, 0, 1, 2),
  MDRP_MIRP.bind(void 0, 1, 1, 0, 1, 3),
  MDRP_MIRP.bind(void 0, 1, 1, 1, 0, 0),
  MDRP_MIRP.bind(void 0, 1, 1, 1, 0, 1),
  MDRP_MIRP.bind(void 0, 1, 1, 1, 0, 2),
  MDRP_MIRP.bind(void 0, 1, 1, 1, 0, 3),
  MDRP_MIRP.bind(void 0, 1, 1, 1, 1, 0),
  MDRP_MIRP.bind(void 0, 1, 1, 1, 1, 1),
  MDRP_MIRP.bind(void 0, 1, 1, 1, 1, 2),
  MDRP_MIRP.bind(void 0, 1, 1, 1, 1, 3),
];
function TokenizerToken(char) {
  this.char = char;
  this.state = {};
  this.activeState = null;
}
__name(TokenizerToken, "Token");
function ContextRange(startIndex, endOffset, contextName) {
  this.contextName = contextName;
  this.startIndex = startIndex;
  this.endOffset = endOffset;
}
__name(ContextRange, "ContextRange");
function ContextChecker(contextName, checkStart, checkEnd) {
  this.contextName = contextName;
  this.openRange = null;
  this.ranges = [];
  this.checkStart = checkStart;
  this.checkEnd = checkEnd;
}
__name(ContextChecker, "ContextChecker");
function ContextParams(context, index) {
  this.context = context;
  this.index = index;
  this.length = context.length;
  this.current = context[index];
  this.backtrack = context.slice(0, index);
  this.lookahead = context.slice(index + 1);
}
__name(ContextParams, "ContextParams");
function TokenizerEvent(eventId) {
  this.eventId = eventId;
  this.subscribers = [];
}
__name(TokenizerEvent, "Event");
function initializeCoreEvents(i) {
  var e = this;
  var t = [
    "start",
    "end",
    "next",
    "newToken",
    "contextStart",
    "contextEnd",
    "insertToken",
    "removeToken",
    "removeRange",
    "replaceToken",
    "replaceRange",
    "composeRUD",
    "updateContextsRanges",
  ];
  t.forEach(function (a) {
    Object.defineProperty(e.events, a, { value: new TokenizerEvent(a) });
  });
  if (i) {
    t.forEach(function (a) {
      var s = i[a];
      if (typeof s == "function") {
        e.events[a].subscribe(s);
      }
    });
  }
  var r = ["insertToken", "removeToken", "removeRange", "replaceToken", "replaceRange", "composeRUD"];
  r.forEach(function (a) {
    e.events[a].subscribe(e.updateContextsRanges);
  });
}
__name(initializeCoreEvents, "initializeCoreEvents");
function Tokenizer(i) {
  this.tokens = [];
  this.registeredContexts = {};
  this.contextCheckers = [];
  this.events = {};
  this.registeredModifiers = [];
  initializeCoreEvents.call(this, i);
}
__name(Tokenizer, "Tokenizer");
TokenizerToken.prototype.setState = function (i, e) {
  this.state[i] = e;
  this.activeState = { key: i, value: this.state[i] };
  return this.activeState;
};
TokenizerToken.prototype.getState = function (i) {
  return this.state[i] || null;
};
Tokenizer.prototype.inboundIndex = function (i) {
  return i >= 0 && i < this.tokens.length;
};
Tokenizer.prototype.composeRUD = function (i) {
  var e = this;
  var t = true;
  var r = i.map(function (s) {
    return e[s[0]].apply(e, s.slice(1).concat(t));
  });
  var a = __name(function (s) {
    return typeof s == "object" && s.hasOwnProperty("FAIL");
  }, "hasFAILObject");
  if (r.every(a))
    return { FAIL: "composeRUD: one or more operations hasn't completed successfully", report: r.filter(a) };
  this.dispatch("composeRUD", [
    r.filter(function (s) {
      return !a(s);
    }),
  ]);
};
Tokenizer.prototype.replaceRange = function (i, e, t, r) {
  e = e !== null ? e : this.tokens.length;
  var a = t.every(function (o) {
    return o instanceof TokenizerToken;
  });
  if (!isNaN(i) && this.inboundIndex(i) && a) {
    var s = this.tokens.splice.apply(this.tokens, [i, e].concat(t));
    if (!r) {
      this.dispatch("replaceToken", [i, e, t]);
    }
    return [s, t];
  } else return { FAIL: "replaceRange: invalid tokens or startIndex." };
};
Tokenizer.prototype.replaceToken = function (i, e, t) {
  if (!isNaN(i) && this.inboundIndex(i) && e instanceof TokenizerToken) {
    var r = this.tokens.splice(i, 1, e);
    if (!t) {
      this.dispatch("replaceToken", [i, e]);
    }
    return [r[0], e];
  } else return { FAIL: "replaceToken: invalid token or index." };
};
Tokenizer.prototype.removeRange = function (i, e, t) {
  e = isNaN(e) ? this.tokens.length : e;
  var r = this.tokens.splice(i, e);
  if (!t) {
    this.dispatch("removeRange", [r, i, e]);
  }
  return r;
};
Tokenizer.prototype.removeToken = function (i, e) {
  if (!isNaN(i) && this.inboundIndex(i)) {
    var t = this.tokens.splice(i, 1);
    if (!e) {
      this.dispatch("removeToken", [t, i]);
    }
    return t;
  } else return { FAIL: "removeToken: invalid token index." };
};
Tokenizer.prototype.insertToken = function (i, e, t) {
  var r = i.every(function (a) {
    return a instanceof TokenizerToken;
  });
  return r
    ? (this.tokens.splice.apply(this.tokens, [e, 0].concat(i)), t || this.dispatch("insertToken", [i, e]), i)
    : { FAIL: "insertToken: invalid token(s)." };
};
Tokenizer.prototype.registerModifier = function (i, e, t) {
  this.events.newToken.subscribe(function (r, a) {
    var s = [r, a];
    var o = e === null || e.apply(this, s) === true;
    var d = [r, a];
    if (o) {
      var c = t.apply(this, d);
      r.setState(i, c);
    }
  });
  this.registeredModifiers.push(i);
};
TokenizerEvent.prototype.subscribe = function (i) {
  return typeof i == "function"
    ? this.subscribers.push(i) - 1
    : { FAIL: "invalid '" + this.eventId + "' event handler" };
};
TokenizerEvent.prototype.unsubscribe = function (i) {
  this.subscribers.splice(i, 1);
};
ContextParams.prototype.setCurrentIndex = function (index) {
  this.index = index;
  this.current = this.context[index];
  this.backtrack = this.context.slice(0, index);
  this.lookahead = this.context.slice(index + 1);
};
ContextParams.prototype.get = function (i) {
  switch (true) {
    case i === 0:
      return this.current;
    case i < 0 && Math.abs(i) <= this.backtrack.length:
      return this.backtrack.slice(i)[0];
    case i > 0 && i <= this.lookahead.length:
      return this.lookahead[i - 1];
    default:
      return null;
  }
};
Tokenizer.prototype.rangeToText = function (i) {
  if (i instanceof ContextRange)
    return this.getRangeTokens(i)
      .map(function (e) {
        return e.char;
      })
      .join("");
};
Tokenizer.prototype.getText = function () {
  return this.tokens
    .map(function (i) {
      return i.char;
    })
    .join("");
};
Tokenizer.prototype.getContext = function (i) {
  var e = this.registeredContexts[i];
  return e || null;
};
Tokenizer.prototype.on = function (i, e) {
  var t = this.events[i];
  return t ? t.subscribe(e) : null;
};
Tokenizer.prototype.dispatch = function (i, e) {
  var t = this;
  var r = this.events[i];
  if (r instanceof TokenizerEvent) {
    r.subscribers.forEach(function (a) {
      a.apply(t, e || []);
    });
  }
};
Tokenizer.prototype.registerContextChecker = function (i, e, t) {
  if (this.getContext(i)) return { FAIL: "context name '" + i + "' is already registered." };
  if (typeof e != "function") return { FAIL: "missing context start check." };
  if (typeof t != "function") return { FAIL: "missing context end check." };
  var contextChecker = new ContextChecker(i, e, t);
  this.registeredContexts[i] = contextChecker;
  this.contextCheckers.push(contextChecker);
  return contextChecker;
};
Tokenizer.prototype.getRangeTokens = function (i) {
  var e = i.startIndex + i.endOffset;
  return [].concat(this.tokens.slice(i.startIndex, e));
};
Tokenizer.prototype.getContextRanges = function (i) {
  var context = this.getContext(i);
  return context ? context.ranges : { FAIL: "context checker '" + i + "' is not registered." };
};
Tokenizer.prototype.resetContextsRanges = function () {
  var registeredContexts = this.registeredContexts;
  for (var e in registeredContexts)
    if (registeredContexts.hasOwnProperty(e)) {
      var t = registeredContexts[e];
      t.ranges = [];
    }
};
Tokenizer.prototype.updateContextsRanges = function () {
  this.resetContextsRanges();
  for (
    var i = this.tokens.map(function (r) {
        return r.char;
      }),
      e = 0;
    e < i.length;
    e++
  ) {
    var t = new ContextParams(i, e);
    this.runContextCheck(t);
  }
  this.dispatch("updateContextsRanges", [this.registeredContexts]);
};
Tokenizer.prototype.setEndOffset = function (i, e) {
  var startIndex = this.getContext(e).openRange.startIndex;
  var contextRange = new ContextRange(startIndex, i, e);
  var ranges = this.getContext(e).ranges;
  contextRange.rangeId = e + "." + ranges.length;
  ranges.push(contextRange);
  this.getContext(e).openRange = null;
  return contextRange;
};
Tokenizer.prototype.runContextCheck = function (i) {
  var e = this;
  var index = i.index;
  this.contextCheckers.forEach(function (r) {
    var contextName = r.contextName;
    var s = e.getContext(contextName).openRange;
    if (!s && r.checkStart(i)) {
      s = new ContextRange(index, null, contextName);
      e.getContext(contextName).openRange = s;
      e.dispatch("contextStart", [contextName, index]);
    }
    if (s && r.checkEnd(i)) {
      var o = index - s.startIndex + 1;
      var d = e.setEndOffset(o, contextName);
      e.dispatch("contextEnd", [contextName, d]);
    }
  });
};
Tokenizer.prototype.tokenize = function (i) {
  this.tokens = [];
  this.resetContextsRanges();
  var e = Array.from(i);
  this.dispatch("start");
  for (var t = 0; t < e.length; t++) {
    var r = e[t];
    var a = new ContextParams(e, t);
    this.dispatch("next", [a]);
    this.runContextCheck(a);
    var s = new TokenizerToken(r);
    this.tokens.push(s);
    this.dispatch("newToken", [s, a]);
  }
  this.dispatch("end", [this.tokens]);
  return this.tokens;
};
function isArabicChar(i) {
  return /[\u0600-\u065F\u066A-\u06D2\u06FA-\u06FF]/.test(i);
}
__name(isArabicChar, "isArabicChar");
function isIsolatedArabicChar(i) {
  return /[\u0630\u0690\u0621\u0631\u0661\u0671\u0622\u0632\u0672\u0692\u06C2\u0623\u0673\u0693\u06C3\u0624\u0694\u06C4\u0625\u0675\u0695\u06C5\u06E5\u0676\u0696\u06C6\u0627\u0677\u0697\u06C7\u0648\u0688\u0698\u06C8\u0689\u0699\u06C9\u068A\u06CA\u066B\u068B\u06CB\u068C\u068D\u06CD\u06FD\u068E\u06EE\u06FE\u062F\u068F\u06CF\u06EF]/.test(
    i,
  );
}
__name(isIsolatedArabicChar, "isIsolatedArabicChar");
function isTashkeelArabicChar(i) {
  return /[\u0600-\u0605\u060C-\u060E\u0610-\u061B\u061E\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/.test(
    i,
  );
}
__name(isTashkeelArabicChar, "isTashkeelArabicChar");
function isLatinChar(i) {
  return /[A-z]/.test(i);
}
__name(isLatinChar, "isLatinChar");
function isWhiteSpace(i) {
  return /\s/.test(i);
}
__name(isWhiteSpace, "isWhiteSpace");
function FeatureQuery(font) {
  this.font = font;
  this.features = {};
}
__name(FeatureQuery, "FeatureQuery");
function SubstitutionAction(i) {
  this.id = i.id;
  this.tag = i.tag;
  this.substitution = i.substitution;
}
__name(SubstitutionAction, "SubstitutionAction");
function lookupCoverage(i, e) {
  if (!i) return -1;
  switch (e.format) {
    case 1:
      return e.glyphs.indexOf(i);
    case 2:
      for (var ranges = e.ranges, r = 0; r < ranges.length; r++) {
        var a = ranges[r];
        if (i >= a.start && i <= a.end) {
          var s = i - a.start;
          return a.index + s;
        }
      }
      break;
    default:
      return -1;
  }
  return -1;
}
__name(lookupCoverage, "lookupCoverage");
function singleSubstitutionFormat1(i, e) {
  var t = lookupCoverage(i, e.coverage);
  return t === -1 ? null : i + e.deltaGlyphId;
}
__name(singleSubstitutionFormat1, "singleSubstitutionFormat1");
function singleSubstitutionFormat2(i, e) {
  var t = lookupCoverage(i, e.coverage);
  return t === -1 ? null : e.substitute[t];
}
__name(singleSubstitutionFormat2, "singleSubstitutionFormat2");
function lookupCoverageList(i, e) {
  for (var t = [], r = 0; r < i.length; r++) {
    var a = i[r];
    var s = e.current;
    s = Array.isArray(s) ? s[0] : s;
    var o = lookupCoverage(s, a);
    if (o !== -1) {
      t.push(o);
    }
  }
  return t.length !== i.length ? -1 : t;
}
__name(lookupCoverageList, "lookupCoverageList");
function chainingSubstitutionFormat3(i, e) {
  var t = e.inputCoverage.length + e.lookaheadCoverage.length + e.backtrackCoverage.length;
  if (i.context.length < t) return [];
  var r = lookupCoverageList(e.inputCoverage, i);
  if (r === -1) return [];
  var a = e.inputCoverage.length - 1;
  if (i.lookahead.length < e.lookaheadCoverage.length) return [];
  for (var s = i.lookahead.slice(a); s.length && isTashkeelArabicChar(s[0].char);) s.shift();
  var contextParams = new ContextParams(s, 0);
  var d = lookupCoverageList(e.lookaheadCoverage, contextParams);
  var c = [].concat(i.backtrack);
  for (c.reverse(); c.length && isTashkeelArabicChar(c[0].char);) c.shift();
  if (c.length < e.backtrackCoverage.length) return [];
  var contextParams2 = new ContextParams(c, 0);
  var l = lookupCoverageList(e.backtrackCoverage, contextParams2);
  var b =
    r.length === e.inputCoverage.length &&
    d.length === e.lookaheadCoverage.length &&
    l.length === e.backtrackCoverage.length;
  var _ = [];
  if (b)
    for (var u = 0; u < e.lookupRecords.length; u++)
      for (
        var p = e.lookupRecords[u], m = p.lookupListIndex, v = this.getLookupByIndex(m), w = 0;
        w < v.subtables.length;
        w++
      ) {
        var I = v.subtables[w];
        var C = this.getLookupMethod(v, I);
        var W = this.getSubstitutionType(v, I);
        if (W === "12")
          for (var T = 0; T < r.length; T++) {
            var k = i.get(T);
            var S = C(k);
            if (S) {
              _.push(S);
            }
          }
      }
  return _;
}
__name(chainingSubstitutionFormat3, "chainingSubstitutionFormat3");
function ligatureSubstitutionFormat1(i, e) {
  var current = i.current;
  var r = lookupCoverage(current, e.coverage);
  if (r === -1) return null;
  for (var a, s = e.ligatureSets[r], o = 0; o < s.length; o++) {
    a = s[o];
    for (var d = 0; d < a.components.length; d++) {
      var c = i.lookahead[d];
      var f = a.components[d];
      if (c !== f) break;
      if (d === a.components.length - 1) return a;
    }
  }
  return null;
}
__name(ligatureSubstitutionFormat1, "ligatureSubstitutionFormat1");
function decompositionSubstitutionFormat1(i, e) {
  var t = lookupCoverage(i, e.coverage);
  return t === -1 ? null : e.sequences[t];
}
__name(decompositionSubstitutionFormat1, "decompositionSubstitutionFormat1");
FeatureQuery.prototype.getDefaultScriptFeaturesIndexes = function () {
  for (var scripts = this.font.tables.gsub.scripts, i = 0; i < scripts.length; i++) {
    var t = scripts[i];
    if (t.tag === "DFLT") return t.script.defaultLangSys.featureIndexes;
  }
  return [];
};
FeatureQuery.prototype.getScriptFeaturesIndexes = function (i) {
  var tables = this.font.tables;
  if (!tables.gsub) return [];
  if (!i) return this.getDefaultScriptFeaturesIndexes();
  for (var scripts = this.font.tables.gsub.scripts, r = 0; r < scripts.length; r++) {
    var a = scripts[r];
    if (a.tag === i && a.script.defaultLangSys) return a.script.defaultLangSys.featureIndexes;
    var s = a.langSysRecords;
    if (s)
      for (var o = 0; o < s.length; o++) {
        var d = s[o];
        if (d.tag === i) {
          var c = d.langSys;
          return c.featureIndexes;
        }
      }
  }
  return this.getDefaultScriptFeaturesIndexes();
};
FeatureQuery.prototype.mapTagsToFeatures = function (i, e) {
  for (var t = {}, r = 0; r < i.length; r++) {
    var a = i[r].tag;
    var s = i[r].feature;
    t[a] = s;
  }
  this.features[e].tags = t;
};
FeatureQuery.prototype.getScriptFeatures = function (i) {
  var e = this.features[i];
  if (this.features.hasOwnProperty(i)) return e;
  var scriptFeaturesIndexes = this.getScriptFeaturesIndexes(i);
  if (!scriptFeaturesIndexes) return null;
  var gsub = this.font.tables.gsub;
  e = scriptFeaturesIndexes.map(function (a) {
    return gsub.features[a];
  });
  this.features[i] = e;
  this.mapTagsToFeatures(e, i);
  return e;
};
FeatureQuery.prototype.getSubstitutionType = function (i, e) {
  var t = i.lookupType.toString();
  var r = e.substFormat.toString();
  return t + r;
};
FeatureQuery.prototype.getLookupMethod = function (i, e) {
  var t = this;
  var substitutionType = this.getSubstitutionType(i, e);
  switch (substitutionType) {
    case "11":
      return function (a) {
        return singleSubstitutionFormat1.apply(t, [a, e]);
      };
    case "12":
      return function (a) {
        return singleSubstitutionFormat2.apply(t, [a, e]);
      };
    case "63":
      return function (a) {
        return chainingSubstitutionFormat3.apply(t, [a, e]);
      };
    case "41":
      return function (a) {
        return ligatureSubstitutionFormat1.apply(t, [a, e]);
      };
    case "21":
      return function (a) {
        return decompositionSubstitutionFormat1.apply(t, [a, e]);
      };
    default:
      throw new Error("lookupType: " + i.lookupType + " - substFormat: " + e.substFormat + " is not yet supported");
  }
};
FeatureQuery.prototype.lookupFeature = function (i) {
  var e = i.contextParams;
  var index = e.index;
  var feature = this.getFeature({ tag: i.tag, script: i.script });
  if (!feature)
    return new Error(
      "font '" +
        this.font.names.fullName.en +
        "' doesn't support feature '" +
        i.tag +
        "' for script '" +
        i.script +
        "'.",
    );
  for (
    var featureLookups = this.getFeatureLookups(feature), s = [].concat(e.context), o = 0;
    o < featureLookups.length;
    o++
  )
    for (var d = featureLookups[o], c = this.getLookupSubtables(d), f = 0; f < c.length; f++) {
      var l = c[f];
      var b = this.getSubstitutionType(d, l);
      var _ = this.getLookupMethod(d, l);
      var u = void 0;
      switch (b) {
        case "11":
          u = _(e.current);
          if (u) {
            s.splice(index, 1, new SubstitutionAction({ id: 11, tag: i.tag, substitution: u }));
          }
          break;
        case "12":
          u = _(e.current);
          if (u) {
            s.splice(index, 1, new SubstitutionAction({ id: 12, tag: i.tag, substitution: u }));
          }
          break;
        case "63":
          u = _(e);
          if (Array.isArray(u) && u.length) {
            s.splice(index, 1, new SubstitutionAction({ id: 63, tag: i.tag, substitution: u }));
          }
          break;
        case "41":
          u = _(e);
          if (u) {
            s.splice(index, 1, new SubstitutionAction({ id: 41, tag: i.tag, substitution: u }));
          }
          break;
        case "21":
          u = _(e.current);
          if (u) {
            s.splice(index, 1, new SubstitutionAction({ id: 21, tag: i.tag, substitution: u }));
          }
          break;
      }
      e = new ContextParams(s, index);
      !(Array.isArray(u) && !u.length) && (u = null);
    }
  return s.length ? s : null;
};
FeatureQuery.prototype.supports = function (i) {
  if (!i.script) return false;
  this.getScriptFeatures(i.script);
  var e = this.features.hasOwnProperty(i.script);
  if (!i.tag) return e;
  var t = this.features[i.script].some(function (r) {
    return r.tag === i.tag;
  });
  return e && t;
};
FeatureQuery.prototype.getLookupSubtables = function (i) {
  return i.subtables || null;
};
FeatureQuery.prototype.getLookupByIndex = function (i) {
  var lookups = this.font.tables.gsub.lookups;
  return lookups[i] || null;
};
FeatureQuery.prototype.getFeatureLookups = function (i) {
  return i.lookupListIndexes.map(this.getLookupByIndex.bind(this));
};
FeatureQuery.prototype.getFeature = __name(function (e) {
  if (!this.font) return { FAIL: "No font was found" };
  if (!this.features.hasOwnProperty(e.script)) {
    this.getScriptFeatures(e.script);
  }
  var t = this.features[e.script];
  return t
    ? t.tags[e.tag]
      ? this.features[e.script].tags[e.tag]
      : null
    : { FAIL: "No feature for script " + e.script };
}, "getFeature");
function arabicWordStartCheck(i) {
  var current = i.current;
  var t = i.get(-1);
  return (t === null && isArabicChar(current)) || (!isArabicChar(t) && isArabicChar(current));
}
__name(arabicWordStartCheck, "arabicWordStartCheck");
function arabicWordEndCheck(i) {
  var e = i.get(1);
  return e === null || !isArabicChar(e);
}
__name(arabicWordEndCheck, "arabicWordEndCheck");
