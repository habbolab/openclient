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
Hinting.prototype.exec = function (glyph, ppem) {
  if (typeof ppem != "number") throw new Error("Point size is not a number!");
  if (!(this._errorState > 2)) {
    var font = this.font;
    var prepState = this._prepState;
    if (!prepState || prepState.ppem !== ppem) {
      var fpgmState = this._fpgmState;
      if (!fpgmState) {
        HintingState.prototype = defaultHintingState;
        fpgmState = this._fpgmState = new HintingState("fpgm", font.tables.fpgm);
        fpgmState.funcs = [];
        fpgmState.font = font;
        if (exports.DEBUG) {
          fpgmState.step = -1;
        }
        try {
          exec(fpgmState);
        } catch {
          this._errorState = 3;
          return;
        }
      }
      HintingState.prototype = fpgmState;
      prepState = this._prepState = new HintingState("prep", font.tables.prep);
      prepState.ppem = ppem;
      var cvt = font.tables.cvt;
      if (cvt)
        for (
          var scaledCvt = (prepState.cvt = new Array(cvt.length)), scale = ppem / font.unitsPerEm, cvtIndex = 0;
          cvtIndex < cvt.length;
          cvtIndex++
        )
          scaledCvt[cvtIndex] = cvt[cvtIndex] * scale;
      else prepState.cvt = [];
      if (exports.DEBUG) {
        prepState.step = -1;
      }
      try {
        exec(prepState);
      } catch {
        this._errorState < 2;
        this._errorState = 2;
      }
    }
    if (!(this._errorState > 1))
      try {
        return execGlyph(glyph, prepState);
      } catch {
        this._errorState < 1;
        this._errorState = 1;
        return;
      }
  }
};
execGlyph = __name(function (glyph, prepState) {
  var xScale = prepState.ppem / prepState.font.unitsPerEm;
  var yScale = xScale;
  var components = glyph.components;
  var contours;
  var zone;
  var state;
  HintingState.prototype = prepState;
  if (!components) {
    state = new HintingState("glyf", glyph.instructions);
    if (exports.DEBUG) {
      state.step = -1;
    }
    execComponent(glyph, state, xScale, yScale);
    zone = state.gZone;
  } else {
    var font = prepState.font;
    zone = [];
    contours = [];
    for (var componentIndex = 0; componentIndex < components.length; componentIndex++) {
      var component = components[componentIndex];
      var componentGlyph = font.glyphs.get(component.glyphIndex);
      state = new HintingState("glyf", componentGlyph.instructions);
      if (exports.DEBUG) {
        state.step = -1;
      }
      execComponent(componentGlyph, state, xScale, yScale);
      for (
        var dx = Math.round(component.dx * xScale),
          dy = Math.round(component.dy * yScale),
          componentZone = state.gZone,
          componentContours = state.contours,
          pointIndex = 0;
        pointIndex < componentZone.length;
        pointIndex++
      ) {
        var point = componentZone[pointIndex];
        point.xTouched = point.yTouched = false;
        point.xo = point.x = point.x + dx;
        point.yo = point.y = point.y + dy;
      }
      var pointOffset = zone.length;
      zone.push.apply(zone, componentZone);
      for (var contourIndex = 0; contourIndex < componentContours.length; contourIndex++)
        contours.push(componentContours[contourIndex] + pointOffset);
    }
    if (glyph.instructions && !state.inhibitGridFit) {
      state = new HintingState("glyf", glyph.instructions);
      state.gZone = state.z0 = state.z1 = state.z2 = zone;
      state.contours = contours;
      zone.push(new HPoint(0, 0), new HPoint(Math.round(glyph.advanceWidth * xScale), 0));
      if (exports.DEBUG) {
        state.step = -1;
      }
      exec(state);
      zone.length -= 2;
    }
  }
  return zone;
}, "execGlyph");
execComponent = __name(function (glyph, state, xScale, yScale) {
  for (
    var points = glyph.points || [],
      length = points.length,
      zone = (state.gZone = state.z0 = state.z1 = state.z2 = []),
      contours = (state.contours = []),
      point,
      pointIndex = 0;
    pointIndex < length;
    pointIndex++
  ) {
    point = points[pointIndex];
    zone[pointIndex] = new HPoint(point.x * xScale, point.y * yScale, point.lastPointOfContour, point.onCurve);
  }
  for (var contourStart, nextPoint, index = 0; index < length; index++) {
    point = zone[index];
    if (!contourStart) {
      contourStart = point;
      contours.push(index);
    }
    if (point.lastPointOfContour) {
      point.nextPointOnContour = contourStart;
      contourStart.prevPointOnContour = point;
      contourStart = void 0;
    } else {
      nextPoint = zone[index + 1];
      point.nextPointOnContour = nextPoint;
      nextPoint.prevPointOnContour = point;
    }
  }
  if (!state.inhibitGridFit) {
    if (exports.DEBUG) for (var i = 0; i < length; i++);
    zone.push(new HPoint(0, 0), new HPoint(Math.round(glyph.advanceWidth * xScale), 0));
    exec(state);
    zone.length -= 2;
    if (exports.DEBUG) for (var pointNumber = 0; pointNumber < length; pointNumber++);
  }
}, "execComponent");
exec = __name(function (state) {
  var prog = state.prog;
  if (prog) {
    var length = prog.length;
    var handler;
    for (state.ip = 0; state.ip < length; state.ip++) {
      if (exports.DEBUG) {
        state.step++;
      }
      handler = instructionTable[prog[state.ip]];
      if (!handler) throw new Error("unknown instruction: 0x" + Number(prog[state.ip]).toString(16));
      handler(state);
    }
  }
}, "exec");
function initTZone(state) {
  for (var tZone = (state.tZone = new Array(state.gZone.length)), index = 0; index < tZone.length; index++)
    tZone[index] = new HPoint(0, 0);
}
__name(initTZone, "initTZone");
function skip(state, stopAtElse) {
  var prog = state.prog;
  var position = state.ip;
  var depth = 1;
  var opcode;
  do
    if (((opcode = prog[++position]), opcode === 88)) depth++;
    else if (opcode === 89) depth--;
    else if (opcode === 64) position += prog[position + 1] + 1;
    else if (opcode === 65) position += 2 * prog[position + 1] + 1;
    else if (opcode >= 176 && opcode <= 183) position += opcode - 176 + 1;
    else if (opcode >= 184 && opcode <= 191) position += (opcode - 184 + 1) * 2;
    else if (stopAtElse && depth === 1 && opcode === 27) break;
  while (depth > 0);
  state.ip = position;
}
__name(skip, "skip");
function SVTCA(vector, state) {
  exports.DEBUG;
  state.fv = state.pv = state.dpv = vector;
}
__name(SVTCA, "SVTCA");
function SPVTCA(vector, state) {
  exports.DEBUG;
  state.pv = state.dpv = vector;
}
__name(SPVTCA, "SPVTCA");
function SFVTCA(vector, state) {
  exports.DEBUG;
  state.fv = vector;
}
__name(SFVTCA, "SFVTCA");
function SPVTL(perpendicular, state) {
  var stack = state.stack;
  var point2Index = stack.pop();
  var point1Index = stack.pop();
  var point2 = state.z2[point2Index];
  var point1 = state.z1[point1Index];
  exports.DEBUG;
  var dx;
  var dy;
  if (perpendicular) {
    dx = point2.y - point1.y;
    dy = point1.x - point2.x;
  } else {
    dx = point1.x - point2.x;
    dy = point1.y - point2.y;
  }
  state.pv = state.dpv = getUnitVector(dx, dy);
}
__name(SPVTL, "SPVTL");
function SFVTL(perpendicular, state) {
  var stack = state.stack;
  var point2Index = stack.pop();
  var point1Index = stack.pop();
  var point2 = state.z2[point2Index];
  var point1 = state.z1[point1Index];
  exports.DEBUG;
  var dx;
  var dy;
  if (perpendicular) {
    dx = point2.y - point1.y;
    dy = point1.x - point2.x;
  } else {
    dx = point1.x - point2.x;
    dy = point1.y - point2.y;
  }
  state.fv = getUnitVector(dx, dy);
}
__name(SFVTL, "SFVTL");
function SPVFS(state) {
  var stack = state.stack;
  var y = stack.pop();
  var x = stack.pop();
  exports.DEBUG;
  state.pv = state.dpv = getUnitVector(x, y);
}
__name(SPVFS, "SPVFS");
function SFVFS(state) {
  var stack = state.stack;
  var y = stack.pop();
  var x = stack.pop();
  exports.DEBUG;
  state.fv = getUnitVector(x, y);
}
__name(SFVFS, "SFVFS");
function GPV(state) {
  var stack = state.stack;
  var vector = state.pv;
  exports.DEBUG;
  stack.push(vector.x * 16384);
  stack.push(vector.y * 16384);
}
__name(GPV, "GPV");
function GFV(state) {
  var stack = state.stack;
  var vector = state.fv;
  exports.DEBUG;
  stack.push(vector.x * 16384);
  stack.push(vector.y * 16384);
}
__name(GFV, "GFV");
function SFVTPV(state) {
  state.fv = state.pv;
  exports.DEBUG;
}
__name(SFVTPV, "SFVTPV");
function ISECT(state) {
  var stack = state.stack;
  var b1Index = stack.pop();
  var b0Index = stack.pop();
  var a1Index = stack.pop();
  var a0Index = stack.pop();
  var pointIndex = stack.pop();
  var zone0 = state.z0;
  var zone1 = state.z1;
  var b1Point = zone0[b1Index];
  var b0Point = zone0[b0Index];
  var a1Point = zone1[a1Index];
  var a0Point = zone1[a0Index];
  var point = state.z2[pointIndex];
  exports.DEBUG;
  var b1x = b1Point.x;
  var b1y = b1Point.y;
  var b0x = b0Point.x;
  var b0y = b0Point.y;
  var a1x = a1Point.x;
  var a1y = a1Point.y;
  var a0x = a0Point.x;
  var a0y = a0Point.y;
  var denominator = (b1x - b0x) * (a1y - a0y) - (b1y - b0y) * (a1x - a0x);
  var bCross = b1x * b0y - b1y * b0x;
  var aCross = a1x * a0y - a1y * a0x;
  point.x = (bCross * (a1x - a0x) - aCross * (b1x - b0x)) / denominator;
  point.y = (bCross * (a1y - a0y) - aCross * (b1y - b0y)) / denominator;
}
__name(ISECT, "ISECT");
function SRP0(state) {
  state.rp0 = state.stack.pop();
  exports.DEBUG;
}
__name(SRP0, "SRP0");
function SRP1(state) {
  state.rp1 = state.stack.pop();
  exports.DEBUG;
}
__name(SRP1, "SRP1");
function SRP2(state) {
  state.rp2 = state.stack.pop();
  exports.DEBUG;
}
__name(SRP2, "SRP2");
function SZP0(state) {
  var zone = state.stack.pop();
  switch ((exports.DEBUG, (state.zp0 = zone), zone)) {
    case 0:
      if (!state.tZone) {
        initTZone(state);
      }
      state.z0 = state.tZone;
      break;
    case 1:
      state.z0 = state.gZone;
      break;
    default:
      throw new Error("Invalid zone pointer");
  }
}
__name(SZP0, "SZP0");
function SZP1(state) {
  var zone = state.stack.pop();
  switch ((exports.DEBUG, (state.zp1 = zone), zone)) {
    case 0:
      if (!state.tZone) {
        initTZone(state);
      }
      state.z1 = state.tZone;
      break;
    case 1:
      state.z1 = state.gZone;
      break;
    default:
      throw new Error("Invalid zone pointer");
  }
}
__name(SZP1, "SZP1");
function SZP2(state) {
  var zone = state.stack.pop();
  switch ((exports.DEBUG, (state.zp2 = zone), zone)) {
    case 0:
      if (!state.tZone) {
        initTZone(state);
      }
      state.z2 = state.tZone;
      break;
    case 1:
      state.z2 = state.gZone;
      break;
    default:
      throw new Error("Invalid zone pointer");
  }
}
__name(SZP2, "SZP2");
function SZPS(state) {
  var zone = state.stack.pop();
  switch ((exports.DEBUG, (state.zp0 = state.zp1 = state.zp2 = zone), zone)) {
    case 0:
      if (!state.tZone) {
        initTZone(state);
      }
      state.z0 = state.z1 = state.z2 = state.tZone;
      break;
    case 1:
      state.z0 = state.z1 = state.z2 = state.gZone;
      break;
    default:
      throw new Error("Invalid zone pointer");
  }
}
__name(SZPS, "SZPS");
function SLOOP(state) {
  state.loop = state.stack.pop();
  exports.DEBUG;
}
__name(SLOOP, "SLOOP");
function RTG(state) {
  exports.DEBUG;
  state.round = roundToGrid;
}
__name(RTG, "RTG");
function RTHG(state) {
  exports.DEBUG;
  state.round = roundToHalfGrid;
}
__name(RTHG, "RTHG");
function SMD(state) {
  var distance = state.stack.pop();
  exports.DEBUG;
  state.minDis = distance / 64;
}
__name(SMD, "SMD");
function ELSE(state) {
  exports.DEBUG;
  skip(state, false);
}
__name(ELSE, "ELSE");
function JMPR(state) {
  var offset = state.stack.pop();
  exports.DEBUG;
  state.ip += offset - 1;
}
__name(JMPR, "JMPR");
function SCVTCI(state) {
  var cutIn = state.stack.pop();
  exports.DEBUG;
  state.cvCutIn = cutIn / 64;
}
__name(SCVTCI, "SCVTCI");
function DUP(state) {
  var stack = state.stack;
  exports.DEBUG;
  stack.push(stack[stack.length - 1]);
}
__name(DUP, "DUP");
function POP(state) {
  exports.DEBUG;
  state.stack.pop();
}
__name(POP, "POP");
function CLEAR(state) {
  exports.DEBUG;
  state.stack.length = 0;
}
__name(CLEAR, "CLEAR");
function SWAP(state) {
  var stack = state.stack;
  var top = stack.pop();
  var second = stack.pop();
  exports.DEBUG;
  stack.push(top);
  stack.push(second);
}
__name(SWAP, "SWAP");
function DEPTH(state) {
  var stack = state.stack;
  exports.DEBUG;
  stack.push(stack.length);
}
__name(DEPTH, "DEPTH");
function LOOPCALL(state) {
  var stack = state.stack;
  var functionIndex = stack.pop();
  var count = stack.pop();
  exports.DEBUG;
  var returnIp = state.ip;
  var prog = state.prog;
  state.prog = state.funcs[functionIndex];
  for (var callIndex = 0; callIndex < count; callIndex++) {
    exec(state);
    exports.DEBUG;
  }
  state.ip = returnIp;
  state.prog = prog;
}
__name(LOOPCALL, "LOOPCALL");
function CALL(state) {
  var functionIndex = state.stack.pop();
  exports.DEBUG;
  var returnIp = state.ip;
  var prog = state.prog;
  state.prog = state.funcs[functionIndex];
  exec(state);
  state.ip = returnIp;
  state.prog = prog;
  exports.DEBUG;
}
__name(CALL, "CALL");
function CINDEX(state) {
  var stack = state.stack;
  var index = stack.pop();
  exports.DEBUG;
  stack.push(stack[stack.length - index]);
}
__name(CINDEX, "CINDEX");
function MINDEX(state) {
  var stack = state.stack;
  var index = stack.pop();
  exports.DEBUG;
  stack.push(stack.splice(stack.length - index, 1)[0]);
}
__name(MINDEX, "MINDEX");
function FDEF(state) {
  if (state.env !== "fpgm") throw new Error("FDEF not allowed here");
  var stack = state.stack;
  var prog = state.prog;
  var position = state.ip;
  var functionIndex = stack.pop();
  var start = position;
  for (exports.DEBUG; prog[++position] !== 45;);
  state.ip = position;
  state.funcs[functionIndex] = prog.slice(start + 1, position);
}
__name(FDEF, "FDEF");
function MDAP(round, state) {
  var pointIndex = state.stack.pop();
  var point = state.z0[pointIndex];
  var freedomVector = state.fv;
  var projectionVector = state.pv;
  exports.DEBUG;
  var distance = projectionVector.distance(point, HPZero);
  if (round) {
    distance = state.round(distance);
  }
  freedomVector.setRelative(point, HPZero, distance, projectionVector);
  freedomVector.touch(point);
  state.rp0 = state.rp1 = pointIndex;
}
__name(MDAP, "MDAP");
function IUP(axis, state) {
  var zone = state.z2;
  var pointCount = zone.length - 2;
  var point;
  var prevTouched;
  var nextTouched;
  exports.DEBUG;
  for (var index = 0; index < pointCount; index++) {
    point = zone[index];
    !axis.touched(point) &&
      ((prevTouched = point.prevTouched(axis)),
      prevTouched !== point &&
        ((nextTouched = point.nextTouched(axis)),
        prevTouched === nextTouched &&
          axis.setRelative(point, point, axis.distance(prevTouched, prevTouched, false, true), axis, true),
        axis.interpolate(point, prevTouched, nextTouched, axis)));
  }
}
__name(IUP, "IUP");
function SHP(useRp1, state) {
  for (
    var stack = state.stack,
      refIndex = useRp1 ? state.rp1 : state.rp2,
      refPoint = (useRp1 ? state.z0 : state.z1)[refIndex],
      freedomVector = state.fv,
      projectionVector = state.pv,
      loopCount = state.loop,
      zone = state.z2;
    loopCount--;
  ) {
    var pointIndex = stack.pop();
    var point = zone[pointIndex];
    var distance = projectionVector.distance(refPoint, refPoint, false, true);
    freedomVector.setRelative(point, point, distance, projectionVector);
    freedomVector.touch(point);
    exports.DEBUG;
  }
  state.loop = 1;
}
__name(SHP, "SHP");
function SHC(useRp1, state) {
  var stack = state.stack;
  var refIndex = useRp1 ? state.rp1 : state.rp2;
  var refPoint = (useRp1 ? state.z0 : state.z1)[refIndex];
  var freedomVector = state.fv;
  var projectionVector = state.pv;
  var contourIndex = stack.pop();
  var firstPoint = state.z2[state.contours[contourIndex]];
  var current = firstPoint;
  exports.DEBUG;
  var distance = projectionVector.distance(refPoint, refPoint, false, true);
  do {
    if (current !== refPoint) {
      freedomVector.setRelative(current, current, distance, projectionVector);
    }
    current = current.nextPointOnContour;
  } while (current !== firstPoint);
}
__name(SHC, "SHC");
function SHZ(useRp1, state) {
  var stack = state.stack;
  var refIndex = useRp1 ? state.rp1 : state.rp2;
  var refPoint = (useRp1 ? state.z0 : state.z1)[refIndex];
  var freedomVector = state.fv;
  var projectionVector = state.pv;
  var zoneIndex = stack.pop();
  exports.DEBUG;
  var zone;
  switch (zoneIndex) {
    case 0:
      zone = state.tZone;
      break;
    case 1:
      zone = state.gZone;
      break;
    default:
      throw new Error("Invalid zone");
  }
  for (
    var point,
      distance = projectionVector.distance(refPoint, refPoint, false, true),
      pointCount = zone.length - 2,
      index = 0;
    index < pointCount;
    index++
  ) {
    point = zone[index];
    freedomVector.setRelative(point, point, distance, projectionVector);
  }
}
__name(SHZ, "SHZ");
function SHPIX(state) {
  for (
    var stack = state.stack,
      loopCount = state.loop,
      freedomVector = state.fv,
      amount = stack.pop() / 64,
      zone = state.z2;
    loopCount--;
  ) {
    var pointIndex = stack.pop();
    var point = zone[pointIndex];
    exports.DEBUG;
    freedomVector.setRelative(point, point, amount);
    freedomVector.touch(point);
  }
  state.loop = 1;
}
__name(SHPIX, "SHPIX");
function IP_(state) {
  for (
    var stack = state.stack,
      rp1 = state.rp1,
      refPoint2Index = state.rp2,
      loopCount = state.loop,
      refPoint1 = state.z0[rp1],
      refPoint2 = state.z1[refPoint2Index],
      freedomVector = state.fv,
      dpv = state.dpv,
      zone = state.z2;
    loopCount--;
  ) {
    var pointIndex = stack.pop();
    var point = zone[pointIndex];
    exports.DEBUG;
    freedomVector.interpolate(point, refPoint1, refPoint2, dpv);
    freedomVector.touch(point);
  }
  state.loop = 1;
}
__name(IP_, "IP");
function MSIRP(setRp0, state) {
  var stack = state.stack;
  var distance = stack.pop() / 64;
  var pointIndex = stack.pop();
  var point = state.z1[pointIndex];
  var refPoint = state.z0[state.rp0];
  var freedomVector = state.fv;
  var projectionVector = state.pv;
  freedomVector.setRelative(point, refPoint, distance, projectionVector);
  freedomVector.touch(point);
  exports.DEBUG;
  state.rp1 = state.rp0;
  state.rp2 = pointIndex;
  if (setRp0) {
    state.rp0 = pointIndex;
  }
}
__name(MSIRP, "MSIRP");
function ALIGNRP(state) {
  for (
    var stack = state.stack,
      rp0 = state.rp0,
      refPoint = state.z0[rp0],
      loopCount = state.loop,
      freedomVector = state.fv,
      projectionVector = state.pv,
      zone = state.z1;
    loopCount--;
  ) {
    var pointIndex = stack.pop();
    var point = zone[pointIndex];
    exports.DEBUG;
    freedomVector.setRelative(point, refPoint, 0, projectionVector);
    freedomVector.touch(point);
  }
  state.loop = 1;
}
__name(ALIGNRP, "ALIGNRP");
function RTDG(state) {
  exports.DEBUG;
  state.round = roundToDoubleGrid;
}
__name(RTDG, "RTDG");
function MIAP(useCvtCutIn, state) {
  var stack = state.stack;
  var cvtIndex = stack.pop();
  var pointIndex = stack.pop();
  var point = state.z0[pointIndex];
  var freedomVector = state.fv;
  var projectionVector = state.pv;
  var cvtValue = state.cvt[cvtIndex];
  exports.DEBUG;
  var distance = projectionVector.distance(point, HPZero);
  if (useCvtCutIn) {
    if (Math.abs(distance - cvtValue) < state.cvCutIn) {
      distance = cvtValue;
    }
    distance = state.round(distance);
  }
  freedomVector.setRelative(point, HPZero, distance, projectionVector);
  if (state.zp0 === 0) {
    point.xo = point.x;
    point.yo = point.y;
  }
  freedomVector.touch(point);
  state.rp0 = state.rp1 = pointIndex;
}
__name(MIAP, "MIAP");
function NPUSHB(state) {
  var prog = state.prog;
  var position = state.ip;
  var stack = state.stack;
  var count = prog[++position];
  exports.DEBUG;
  for (var index = 0; index < count; index++) stack.push(prog[++position]);
  state.ip = position;
}
__name(NPUSHB, "NPUSHB");
function NPUSHW(state) {
  var position = state.ip;
  var prog = state.prog;
  var stack = state.stack;
  var count = prog[++position];
  exports.DEBUG;
  for (var index = 0; index < count; index++) {
    var word = (prog[++position] << 8) | prog[++position];
    if (word & 32768) {
      word = -((word ^ 65535) + 1);
    }
    stack.push(word);
  }
  state.ip = position;
}
__name(NPUSHW, "NPUSHW");
function WS_(state) {
  var stack = state.stack;
  var store = state.store;
  if (!store) {
    store = state.store = [];
  }
  var value = stack.pop();
  var index = stack.pop();
  exports.DEBUG;
  store[index] = value;
}
__name(WS_, "WS");
function RS_(state) {
  var stack = state.stack;
  var store = state.store;
  var index = stack.pop();
  exports.DEBUG;
  var value = (store && store[index]) || 0;
  stack.push(value);
}
__name(RS_, "RS");
function WCVTP(state) {
  var stack = state.stack;
  var value = stack.pop();
  var index = stack.pop();
  exports.DEBUG;
  state.cvt[index] = value / 64;
}
__name(WCVTP, "WCVTP");
function RCVT(state) {
  var stack = state.stack;
  var index = stack.pop();
  exports.DEBUG;
  stack.push(state.cvt[index] * 64);
}
__name(RCVT, "RCVT");
function GC_(useOriginal, state) {
  var stack = state.stack;
  var pointIndex = stack.pop();
  var point = state.z2[pointIndex];
  exports.DEBUG;
  stack.push(state.dpv.distance(point, HPZero, useOriginal, false) * 64);
}
__name(GC_, "GC");
function MD_(useOriginal, state) {
  var stack = state.stack;
  var point1Index = stack.pop();
  var point0Index = stack.pop();
  var point1 = state.z1[point1Index];
  var point0 = state.z0[point0Index];
  var distance = state.dpv.distance(point0, point1, useOriginal, useOriginal);
  exports.DEBUG;
  state.stack.push(Math.round(distance * 64));
}
__name(MD_, "MD");
function MPPEM(state) {
  exports.DEBUG;
  state.stack.push(state.ppem);
}
__name(MPPEM, "MPPEM");
function FLIPON(state) {
  exports.DEBUG;
  state.autoFlip = true;
}
__name(FLIPON, "FLIPON");
function LT_(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push(left < right ? 1 : 0);
}
__name(LT_, "LT");
function LTEQ(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push(left <= right ? 1 : 0);
}
__name(LTEQ, "LTEQ");
function GT_(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push(left > right ? 1 : 0);
}
__name(GT_, "GT");
function GTEQ(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push(left >= right ? 1 : 0);
}
__name(GTEQ, "GTEQ");
function EQ_(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push(right === left ? 1 : 0);
}
__name(EQ_, "EQ");
function NEQ(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push(right !== left ? 1 : 0);
}
__name(NEQ, "NEQ");
function ODD(state) {
  var stack = state.stack;
  var value = stack.pop();
  exports.DEBUG;
  stack.push(Math.trunc(value) % 2 ? 1 : 0);
}
__name(ODD, "ODD");
function EVEN(state) {
  var stack = state.stack;
  var value = stack.pop();
  exports.DEBUG;
  stack.push(Math.trunc(value) % 2 ? 0 : 1);
}
__name(EVEN, "EVEN");
function IF_(state) {
  var condition = state.stack.pop();
  exports.DEBUG;
  if (!condition) {
    skip(state, true);
    exports.DEBUG;
  }
}
__name(IF_, "IF");
function EIF(state) {
  exports.DEBUG;
}
__name(EIF, "EIF");
function AND(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push(right && left ? 1 : 0);
}
__name(AND, "AND");
function OR_(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push(right || left ? 1 : 0);
}
__name(OR_, "OR");
function NOT(state) {
  var stack = state.stack;
  var value = stack.pop();
  exports.DEBUG;
  stack.push(value ? 0 : 1);
}
__name(NOT, "NOT");
function DELTAP123(range, state) {
  var stack = state.stack;
  var count = stack.pop();
  var freedomVector = state.fv;
  var projectionVector = state.pv;
  var ppem = state.ppem;
  var base = state.deltaBase + (range - 1) * 16;
  var deltaShift = state.deltaShift;
  var zone = state.z0;
  exports.DEBUG;
  for (var index = 0; index < count; index++) {
    var pointIndex = stack.pop();
    var deltaArg = stack.pop();
    var deltaPpem = base + ((deltaArg & 240) >> 4);
    if (deltaPpem === ppem) {
      var step = (deltaArg & 15) - 8;
      if (step >= 0) {
        step++;
      }
      exports.DEBUG;
      var point = zone[pointIndex];
      freedomVector.setRelative(point, point, step * deltaShift, projectionVector);
    }
  }
}
__name(DELTAP123, "DELTAP123");
function SDB(state) {
  var stack = state.stack;
  var base = stack.pop();
  exports.DEBUG;
  state.deltaBase = base;
}
__name(SDB, "SDB");
function SDS(state) {
  var stack = state.stack;
  var shift = stack.pop();
  exports.DEBUG;
  state.deltaShift = Math.pow(0.5, shift);
}
__name(SDS, "SDS");
function ADD(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push(left + right);
}
__name(ADD, "ADD");
function SUB(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push(left - right);
}
__name(SUB, "SUB");
function DIV(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push((left * 64) / right);
}
__name(DIV, "DIV");
function MUL(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push((left * right) / 64);
}
__name(MUL, "MUL");
function ABS(state) {
  var stack = state.stack;
  var value = stack.pop();
  exports.DEBUG;
  stack.push(Math.abs(value));
}
__name(ABS, "ABS");
function NEG(state) {
  var stack = state.stack;
  var value = stack.pop();
  exports.DEBUG;
  stack.push(-value);
}
__name(NEG, "NEG");
function FLOOR(state) {
  var stack = state.stack;
  var value = stack.pop();
  exports.DEBUG;
  stack.push(Math.floor(value / 64) * 64);
}
__name(FLOOR, "FLOOR");
function CEILING(state) {
  var stack = state.stack;
  var value = stack.pop();
  exports.DEBUG;
  stack.push(Math.ceil(value / 64) * 64);
}
__name(CEILING, "CEILING");
function ROUND(unused, state) {
  var stack = state.stack;
  var value = stack.pop();
  exports.DEBUG;
  stack.push(state.round(value / 64) * 64);
}
__name(ROUND, "ROUND");
function WCVTF(state) {
  var stack = state.stack;
  var value = stack.pop();
  var index = stack.pop();
  exports.DEBUG;
  state.cvt[index] = (value * state.ppem) / state.font.unitsPerEm;
}
__name(WCVTF, "WCVTF");
function DELTAC123(range, state) {
  var stack = state.stack;
  var count = stack.pop();
  var ppem = state.ppem;
  var base = state.deltaBase + (range - 1) * 16;
  var deltaShift = state.deltaShift;
  exports.DEBUG;
  for (var index = 0; index < count; index++) {
    var cvtIndex = stack.pop();
    var deltaArg = stack.pop();
    var deltaPpem = base + ((deltaArg & 240) >> 4);
    if (deltaPpem === ppem) {
      var step = (deltaArg & 15) - 8;
      if (step >= 0) {
        step++;
      }
      var delta = step * deltaShift;
      exports.DEBUG;
      state.cvt[cvtIndex] += delta;
    }
  }
}
__name(DELTAC123, "DELTAC123");
function SROUND(state) {
  var value = state.stack.pop();
  exports.DEBUG;
  state.round = roundSuper;
  var period;
  switch (value & 192) {
    case 0:
      period = 0.5;
      break;
    case 64:
      period = 1;
      break;
    case 128:
      period = 2;
      break;
    default:
      throw new Error("invalid SROUND value");
  }
  switch (((state.srPeriod = period), value & 48)) {
    case 0:
      state.srPhase = 0;
      break;
    case 16:
      state.srPhase = 0.25 * period;
      break;
    case 32:
      state.srPhase = 0.5 * period;
      break;
    case 48:
      state.srPhase = 0.75 * period;
      break;
    default:
      throw new Error("invalid SROUND value");
  }
  value &= 15;
  if (value === 0) {
    state.srThreshold = 0;
  } else {
    state.srThreshold = (value / 8 - 0.5) * period;
  }
}
__name(SROUND, "SROUND");
function S45ROUND(state) {
  var value = state.stack.pop();
  exports.DEBUG;
  state.round = roundSuper;
  var period;
  switch (value & 192) {
    case 0:
      period = Math.sqrt(2) / 2;
      break;
    case 64:
      period = Math.sqrt(2);
      break;
    case 128:
      period = 2 * Math.sqrt(2);
      break;
    default:
      throw new Error("invalid S45ROUND value");
  }
  switch (((state.srPeriod = period), value & 48)) {
    case 0:
      state.srPhase = 0;
      break;
    case 16:
      state.srPhase = 0.25 * period;
      break;
    case 32:
      state.srPhase = 0.5 * period;
      break;
    case 48:
      state.srPhase = 0.75 * period;
      break;
    default:
      throw new Error("invalid S45ROUND value");
  }
  value &= 15;
  if (value === 0) {
    state.srThreshold = 0;
  } else {
    state.srThreshold = (value / 8 - 0.5) * period;
  }
}
__name(S45ROUND, "S45ROUND");
function ROFF(state) {
  exports.DEBUG;
  state.round = roundOff;
}
__name(ROFF, "ROFF");
function RUTG(state) {
  exports.DEBUG;
  state.round = roundUpToGrid;
}
__name(RUTG, "RUTG");
function RDTG(state) {
  exports.DEBUG;
  state.round = roundDownToGrid;
}
__name(RDTG, "RDTG");
function SCANCTRL(state) {
  var value = state.stack.pop();
  exports.DEBUG;
}
__name(SCANCTRL, "SCANCTRL");
function SDPVTL(perpendicular, state) {
  var stack = state.stack;
  var point2Index = stack.pop();
  var point1Index = stack.pop();
  var point2 = state.z2[point2Index];
  var point1 = state.z1[point1Index];
  exports.DEBUG;
  var dx;
  var dy;
  if (perpendicular) {
    dx = point2.y - point1.y;
    dy = point1.x - point2.x;
  } else {
    dx = point1.x - point2.x;
    dy = point1.y - point2.y;
  }
  state.dpv = getUnitVector(dx, dy);
}
__name(SDPVTL, "SDPVTL");
function GETINFO(state) {
  var stack = state.stack;
  var selector = stack.pop();
  var result = 0;
  exports.DEBUG;
  if (selector & 1) {
    result = 35;
  }
  if (selector & 32) {
    result |= 4096;
  }
  stack.push(result);
}
__name(GETINFO, "GETINFO");
function ROLL(state) {
  var stack = state.stack;
  var top = stack.pop();
  var middle = stack.pop();
  var bottom = stack.pop();
  exports.DEBUG;
  stack.push(middle);
  stack.push(top);
  stack.push(bottom);
}
__name(ROLL, "ROLL");
function MAX(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push(Math.max(left, right));
}
__name(MAX, "MAX");
function MIN(state) {
  var stack = state.stack;
  var right = stack.pop();
  var left = stack.pop();
  exports.DEBUG;
  stack.push(Math.min(left, right));
}
__name(MIN, "MIN");
function SCANTYPE(state) {
  var value = state.stack.pop();
  exports.DEBUG;
}
__name(SCANTYPE, "SCANTYPE");
function INSTCTRL(state) {
  var selector = state.stack.pop();
  var value = state.stack.pop();
  switch ((exports.DEBUG, selector)) {
    case 1:
      state.inhibitGridFit = !!value;
      return;
    case 2:
      state.ignoreCvt = !!value;
      return;
    default:
      throw new Error("invalid INSTCTRL[] selector");
  }
}
__name(INSTCTRL, "INSTCTRL");
function PUSHB(count, state) {
  var stack = state.stack;
  var prog = state.prog;
  var position = state.ip;
  exports.DEBUG;
  for (var index = 0; index < count; index++) stack.push(prog[++position]);
  state.ip = position;
}
__name(PUSHB, "PUSHB");
function PUSHW(count, state) {
  var position = state.ip;
  var prog = state.prog;
  var stack = state.stack;
  exports.DEBUG;
  for (var index = 0; index < count; index++) {
    var word = (prog[++position] << 8) | prog[++position];
    if (word & 32768) {
      word = -((word ^ 65535) + 1);
    }
    stack.push(word);
  }
  state.ip = position;
}
__name(PUSHW, "PUSHW");
function MDRP_MIRP(isMirp, setRp0, keepMinDistance, round, distanceType, state) {
  var stack = state.stack;
  var cvtIndex = isMirp && stack.pop();
  var pointIndex = stack.pop();
  var rp0 = state.rp0;
  var refPoint = state.z0[rp0];
  var point = state.z1[pointIndex];
  var minDis = state.minDis;
  var freedomVector = state.fv;
  var dpv = state.dpv;
  var measured;
  var distance;
  var sign;
  var cvtDistance;
  distance = measured = dpv.distance(point, refPoint, true, true);
  sign = distance >= 0 ? 1 : -1;
  distance = Math.abs(distance);
  if (isMirp) {
    cvtDistance = state.cvt[cvtIndex];
    if (round && Math.abs(distance - cvtDistance) < state.cvCutIn) {
      distance = cvtDistance;
    }
  }
  if (keepMinDistance && distance < minDis) {
    distance = minDis;
  }
  if (round) {
    distance = state.round(distance);
  }
  freedomVector.setRelative(point, refPoint, sign * distance, dpv);
  freedomVector.touch(point);
  exports.DEBUG;
  state.rp1 = state.rp0;
  state.rp2 = pointIndex;
  if (setRp0) {
    state.rp0 = pointIndex;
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
function initializeCoreEvents(eventHandlers) {
  var tokenizer = this;
  var eventNames = [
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
  eventNames.forEach(function (eventName) {
    Object.defineProperty(tokenizer.events, eventName, { value: new TokenizerEvent(eventName) });
  });
  if (eventHandlers) {
    eventNames.forEach(function (eventName) {
      var handler = eventHandlers[eventName];
      if (typeof handler == "function") {
        tokenizer.events[eventName].subscribe(handler);
      }
    });
  }
  var updateEventNames = ["insertToken", "removeToken", "removeRange", "replaceToken", "replaceRange", "composeRUD"];
  updateEventNames.forEach(function (eventName) {
    tokenizer.events[eventName].subscribe(tokenizer.updateContextsRanges);
  });
}
__name(initializeCoreEvents, "initializeCoreEvents");
function Tokenizer(events) {
  this.tokens = [];
  this.registeredContexts = {};
  this.contextCheckers = [];
  this.events = {};
  this.registeredModifiers = [];
  initializeCoreEvents.call(this, events);
}
__name(Tokenizer, "Tokenizer");
TokenizerToken.prototype.setState = function (key, value) {
  this.state[key] = value;
  this.activeState = { key, value: this.state[key] };
  return this.activeState;
};
TokenizerToken.prototype.getState = function (key) {
  return this.state[key] || null;
};
Tokenizer.prototype.inboundIndex = function (index) {
  return index >= 0 && index < this.tokens.length;
};
Tokenizer.prototype.composeRUD = function (operations) {
  var tokenizer = this;
  var silent = true;
  var results = operations.map(function (operation) {
    return tokenizer[operation[0]].apply(tokenizer, operation.slice(1).concat(silent));
  });
  var hasFailObject = __name(function (result) {
    return typeof result == "object" && result.hasOwnProperty("FAIL");
  }, "hasFAILObject");
  if (results.every(hasFailObject))
    return {
      FAIL: "composeRUD: one or more operations hasn't completed successfully",
      report: results.filter(hasFailObject),
    };
  this.dispatch("composeRUD", [
    results.filter(function (result) {
      return !hasFailObject(result);
    }),
  ]);
};
Tokenizer.prototype.replaceRange = function (startIndex, deleteCount, tokens, silent) {
  deleteCount = deleteCount !== null ? deleteCount : this.tokens.length;
  var allValid = tokens.every(function (token) {
    return token instanceof TokenizerToken;
  });
  if (!isNaN(startIndex) && this.inboundIndex(startIndex) && allValid) {
    var removed = this.tokens.splice.apply(this.tokens, [startIndex, deleteCount].concat(tokens));
    if (!silent) {
      this.dispatch("replaceToken", [startIndex, deleteCount, tokens]);
    }
    return [removed, tokens];
  } else return { FAIL: "replaceRange: invalid tokens or startIndex." };
};
Tokenizer.prototype.replaceToken = function (index, token, silent) {
  if (!isNaN(index) && this.inboundIndex(index) && token instanceof TokenizerToken) {
    var removed = this.tokens.splice(index, 1, token);
    if (!silent) {
      this.dispatch("replaceToken", [index, token]);
    }
    return [removed[0], token];
  } else return { FAIL: "replaceToken: invalid token or index." };
};
Tokenizer.prototype.removeRange = function (startIndex, count, silent) {
  count = isNaN(count) ? this.tokens.length : count;
  var removed = this.tokens.splice(startIndex, count);
  if (!silent) {
    this.dispatch("removeRange", [removed, startIndex, count]);
  }
  return removed;
};
Tokenizer.prototype.removeToken = function (index, silent) {
  if (!isNaN(index) && this.inboundIndex(index)) {
    var removed = this.tokens.splice(index, 1);
    if (!silent) {
      this.dispatch("removeToken", [removed, index]);
    }
    return removed;
  } else return { FAIL: "removeToken: invalid token index." };
};
Tokenizer.prototype.insertToken = function (tokens, index, silent) {
  var allValid = tokens.every(function (token) {
    return token instanceof TokenizerToken;
  });
  return allValid
    ? (this.tokens.splice.apply(this.tokens, [index, 0].concat(tokens)),
      silent || this.dispatch("insertToken", [tokens, index]),
      tokens)
    : { FAIL: "insertToken: invalid token(s)." };
};
Tokenizer.prototype.registerModifier = function (modifierId, condition, modifier) {
  this.events.newToken.subscribe(function (token, contextParams) {
    var conditionArgs = [token, contextParams];
    var conditionMet = condition === null || condition.apply(this, conditionArgs) === true;
    var modifierArgs = [token, contextParams];
    if (conditionMet) {
      var modifierResult = modifier.apply(this, modifierArgs);
      token.setState(modifierId, modifierResult);
    }
  });
  this.registeredModifiers.push(modifierId);
};
TokenizerEvent.prototype.subscribe = function (handler) {
  return typeof handler == "function"
    ? this.subscribers.push(handler) - 1
    : { FAIL: "invalid '" + this.eventId + "' event handler" };
};
TokenizerEvent.prototype.unsubscribe = function (index) {
  this.subscribers.splice(index, 1);
};
ContextParams.prototype.setCurrentIndex = function (index) {
  this.index = index;
  this.current = this.context[index];
  this.backtrack = this.context.slice(0, index);
  this.lookahead = this.context.slice(index + 1);
};
ContextParams.prototype.get = function (offset) {
  switch (true) {
    case offset === 0:
      return this.current;
    case offset < 0 && Math.abs(offset) <= this.backtrack.length:
      return this.backtrack.slice(offset)[0];
    case offset > 0 && offset <= this.lookahead.length:
      return this.lookahead[offset - 1];
    default:
      return null;
  }
};
Tokenizer.prototype.rangeToText = function (range) {
  if (range instanceof ContextRange)
    return this.getRangeTokens(range)
      .map(function (token) {
        return token.char;
      })
      .join("");
};
Tokenizer.prototype.getText = function () {
  return this.tokens
    .map(function (token) {
      return token.char;
    })
    .join("");
};
Tokenizer.prototype.getContext = function (contextName) {
  var context = this.registeredContexts[contextName];
  return context || null;
};
Tokenizer.prototype.on = function (eventId, handler) {
  var event = this.events[eventId];
  return event ? event.subscribe(handler) : null;
};
Tokenizer.prototype.dispatch = function (eventId, args) {
  var tokenizer = this;
  var event = this.events[eventId];
  if (event instanceof TokenizerEvent) {
    event.subscribers.forEach(function (subscriber) {
      subscriber.apply(tokenizer, args || []);
    });
  }
};
Tokenizer.prototype.registerContextChecker = function (contextName, checkStart, checkEnd) {
  if (this.getContext(contextName)) return { FAIL: "context name '" + contextName + "' is already registered." };
  if (typeof checkStart != "function") return { FAIL: "missing context start check." };
  if (typeof checkEnd != "function") return { FAIL: "missing context end check." };
  var contextChecker = new ContextChecker(contextName, checkStart, checkEnd);
  this.registeredContexts[contextName] = contextChecker;
  this.contextCheckers.push(contextChecker);
  return contextChecker;
};
Tokenizer.prototype.getRangeTokens = function (range) {
  var endIndex = range.startIndex + range.endOffset;
  return [].concat(this.tokens.slice(range.startIndex, endIndex));
};
Tokenizer.prototype.getContextRanges = function (contextName) {
  var context = this.getContext(contextName);
  return context ? context.ranges : { FAIL: "context checker '" + contextName + "' is not registered." };
};
Tokenizer.prototype.resetContextsRanges = function () {
  var registeredContexts = this.registeredContexts;
  for (var contextName in registeredContexts)
    if (registeredContexts.hasOwnProperty(contextName)) {
      var context = registeredContexts[contextName];
      context.ranges = [];
    }
};
Tokenizer.prototype.updateContextsRanges = function () {
  this.resetContextsRanges();
  for (
    var chars = this.tokens.map(function (token) {
        return token.char;
      }),
      index = 0;
    index < chars.length;
    index++
  ) {
    var contextParams = new ContextParams(chars, index);
    this.runContextCheck(contextParams);
  }
  this.dispatch("updateContextsRanges", [this.registeredContexts]);
};
Tokenizer.prototype.setEndOffset = function (endOffset, contextName) {
  var startIndex = this.getContext(contextName).openRange.startIndex;
  var contextRange = new ContextRange(startIndex, endOffset, contextName);
  var ranges = this.getContext(contextName).ranges;
  contextRange.rangeId = contextName + "." + ranges.length;
  ranges.push(contextRange);
  this.getContext(contextName).openRange = null;
  return contextRange;
};
Tokenizer.prototype.runContextCheck = function (contextParams) {
  var tokenizer = this;
  var index = contextParams.index;
  this.contextCheckers.forEach(function (checker) {
    var contextName = checker.contextName;
    var openRange = tokenizer.getContext(contextName).openRange;
    if (!openRange && checker.checkStart(contextParams)) {
      openRange = new ContextRange(index, null, contextName);
      tokenizer.getContext(contextName).openRange = openRange;
      tokenizer.dispatch("contextStart", [contextName, index]);
    }
    if (openRange && checker.checkEnd(contextParams)) {
      var endOffset = index - openRange.startIndex + 1;
      var contextRange = tokenizer.setEndOffset(endOffset, contextName);
      tokenizer.dispatch("contextEnd", [contextName, contextRange]);
    }
  });
};
Tokenizer.prototype.tokenize = function (text) {
  this.tokens = [];
  this.resetContextsRanges();
  var chars = Array.from(text);
  this.dispatch("start");
  for (var index = 0; index < chars.length; index++) {
    var char = chars[index];
    var contextParams = new ContextParams(chars, index);
    this.dispatch("next", [contextParams]);
    this.runContextCheck(contextParams);
    var token = new TokenizerToken(char);
    this.tokens.push(token);
    this.dispatch("newToken", [token, contextParams]);
  }
  this.dispatch("end", [this.tokens]);
  return this.tokens;
};
function isArabicChar(char) {
  return /[\u0600-\u065F\u066A-\u06D2\u06FA-\u06FF]/.test(char);
}
__name(isArabicChar, "isArabicChar");
function isIsolatedArabicChar(char) {
  return /[\u0630\u0690\u0621\u0631\u0661\u0671\u0622\u0632\u0672\u0692\u06C2\u0623\u0673\u0693\u06C3\u0624\u0694\u06C4\u0625\u0675\u0695\u06C5\u06E5\u0676\u0696\u06C6\u0627\u0677\u0697\u06C7\u0648\u0688\u0698\u06C8\u0689\u0699\u06C9\u068A\u06CA\u066B\u068B\u06CB\u068C\u068D\u06CD\u06FD\u068E\u06EE\u06FE\u062F\u068F\u06CF\u06EF]/.test(
    char,
  );
}
__name(isIsolatedArabicChar, "isIsolatedArabicChar");
function isTashkeelArabicChar(char) {
  return /[\u0600-\u0605\u060C-\u060E\u0610-\u061B\u061E\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/.test(
    char,
  );
}
__name(isTashkeelArabicChar, "isTashkeelArabicChar");
function isLatinChar(char) {
  return /[A-z]/.test(char);
}
__name(isLatinChar, "isLatinChar");
function isWhiteSpace(char) {
  return /\s/.test(char);
}
__name(isWhiteSpace, "isWhiteSpace");
function FeatureQuery(font) {
  this.font = font;
  this.features = {};
}
__name(FeatureQuery, "FeatureQuery");
function SubstitutionAction(options) {
  this.id = options.id;
  this.tag = options.tag;
  this.substitution = options.substitution;
}
__name(SubstitutionAction, "SubstitutionAction");
function lookupCoverage(glyph, coverage) {
  if (!glyph) return -1;
  switch (coverage.format) {
    case 1:
      return coverage.glyphs.indexOf(glyph);
    case 2:
      for (var ranges = coverage.ranges, rangeIndex = 0; rangeIndex < ranges.length; rangeIndex++) {
        var range = ranges[rangeIndex];
        if (glyph >= range.start && glyph <= range.end) {
          var offset = glyph - range.start;
          return range.index + offset;
        }
      }
      break;
    default:
      return -1;
  }
  return -1;
}
__name(lookupCoverage, "lookupCoverage");
function singleSubstitutionFormat1(glyph, subtable) {
  var coverageIndex = lookupCoverage(glyph, subtable.coverage);
  return coverageIndex === -1 ? null : glyph + subtable.deltaGlyphId;
}
__name(singleSubstitutionFormat1, "singleSubstitutionFormat1");
function singleSubstitutionFormat2(glyph, subtable) {
  var coverageIndex = lookupCoverage(glyph, subtable.coverage);
  return coverageIndex === -1 ? null : subtable.substitute[coverageIndex];
}
__name(singleSubstitutionFormat2, "singleSubstitutionFormat2");
function lookupCoverageList(coverageTables, contextParams) {
  for (var indexes = [], tableIndex = 0; tableIndex < coverageTables.length; tableIndex++) {
    var coverage = coverageTables[tableIndex];
    var glyph = contextParams.current;
    glyph = Array.isArray(glyph) ? glyph[0] : glyph;
    var coverageIndex = lookupCoverage(glyph, coverage);
    if (coverageIndex !== -1) {
      indexes.push(coverageIndex);
    }
  }
  return indexes.length !== coverageTables.length ? -1 : indexes;
}
__name(lookupCoverageList, "lookupCoverageList");
function chainingSubstitutionFormat3(sourceParams, subtable) {
  var requiredLength =
    subtable.inputCoverage.length + subtable.lookaheadCoverage.length + subtable.backtrackCoverage.length;
  if (sourceParams.context.length < requiredLength) return [];
  var inputIndexes = lookupCoverageList(subtable.inputCoverage, sourceParams);
  if (inputIndexes === -1) return [];
  var lastInputIndex = subtable.inputCoverage.length - 1;
  if (sourceParams.lookahead.length < subtable.lookaheadCoverage.length) return [];
  for (
    var lookahead = sourceParams.lookahead.slice(lastInputIndex);
    lookahead.length && isTashkeelArabicChar(lookahead[0].char);
  )
    lookahead.shift();
  var contextParams = new ContextParams(lookahead, 0);
  var lookaheadIndexes = lookupCoverageList(subtable.lookaheadCoverage, contextParams);
  var backtrack = [].concat(sourceParams.backtrack);
  for (backtrack.reverse(); backtrack.length && isTashkeelArabicChar(backtrack[0].char);) backtrack.shift();
  if (backtrack.length < subtable.backtrackCoverage.length) return [];
  var backtrackParams = new ContextParams(backtrack, 0);
  var backtrackIndexes = lookupCoverageList(subtable.backtrackCoverage, backtrackParams);
  var allMatched =
    inputIndexes.length === subtable.inputCoverage.length &&
    lookaheadIndexes.length === subtable.lookaheadCoverage.length &&
    backtrackIndexes.length === subtable.backtrackCoverage.length;
  var substitutions = [];
  if (allMatched)
    for (var recordIndex = 0; recordIndex < subtable.lookupRecords.length; recordIndex++)
      for (
        var record = subtable.lookupRecords[recordIndex],
          lookupListIndex = record.lookupListIndex,
          lookup = this.getLookupByIndex(lookupListIndex),
          subtableIndex = 0;
        subtableIndex < lookup.subtables.length;
        subtableIndex++
      ) {
        var lookupSubtable = lookup.subtables[subtableIndex];
        var lookupMethod = this.getLookupMethod(lookup, lookupSubtable);
        var substitutionType = this.getSubstitutionType(lookup, lookupSubtable);
        if (substitutionType === "12")
          for (var inputIndex = 0; inputIndex < inputIndexes.length; inputIndex++) {
            var glyph = sourceParams.get(inputIndex);
            var substitution = lookupMethod(glyph);
            if (substitution) {
              substitutions.push(substitution);
            }
          }
      }
  return substitutions;
}
__name(chainingSubstitutionFormat3, "chainingSubstitutionFormat3");
function ligatureSubstitutionFormat1(contextParams, subtable) {
  var current = contextParams.current;
  var coverageIndex = lookupCoverage(current, subtable.coverage);
  if (coverageIndex === -1) return null;
  for (
    var ligature, ligatureSet = subtable.ligatureSets[coverageIndex], ligatureIndex = 0;
    ligatureIndex < ligatureSet.length;
    ligatureIndex++
  ) {
    ligature = ligatureSet[ligatureIndex];
    for (var componentIndex = 0; componentIndex < ligature.components.length; componentIndex++) {
      var lookaheadGlyph = contextParams.lookahead[componentIndex];
      var component = ligature.components[componentIndex];
      if (lookaheadGlyph !== component) break;
      if (componentIndex === ligature.components.length - 1) return ligature;
    }
  }
  return null;
}
__name(ligatureSubstitutionFormat1, "ligatureSubstitutionFormat1");
function decompositionSubstitutionFormat1(glyph, subtable) {
  var coverageIndex = lookupCoverage(glyph, subtable.coverage);
  return coverageIndex === -1 ? null : subtable.sequences[coverageIndex];
}
__name(decompositionSubstitutionFormat1, "decompositionSubstitutionFormat1");
FeatureQuery.prototype.getDefaultScriptFeaturesIndexes = function () {
  for (var scripts = this.font.tables.gsub.scripts, i = 0; i < scripts.length; i++) {
    var script = scripts[i];
    if (script.tag === "DFLT") return script.script.defaultLangSys.featureIndexes;
  }
  return [];
};
FeatureQuery.prototype.getScriptFeaturesIndexes = function (scriptTag) {
  var tables = this.font.tables;
  if (!tables.gsub) return [];
  if (!scriptTag) return this.getDefaultScriptFeaturesIndexes();
  for (var scripts = this.font.tables.gsub.scripts, scriptIndex = 0; scriptIndex < scripts.length; scriptIndex++) {
    var script = scripts[scriptIndex];
    if (script.tag === scriptTag && script.script.defaultLangSys) return script.script.defaultLangSys.featureIndexes;
    var langSysRecords = script.langSysRecords;
    if (langSysRecords)
      for (var langIndex = 0; langIndex < langSysRecords.length; langIndex++) {
        var langSysRecord = langSysRecords[langIndex];
        if (langSysRecord.tag === scriptTag) {
          var langSys = langSysRecord.langSys;
          return langSys.featureIndexes;
        }
      }
  }
  return this.getDefaultScriptFeaturesIndexes();
};
FeatureQuery.prototype.mapTagsToFeatures = function (features, script) {
  for (var tags = {}, index = 0; index < features.length; index++) {
    var tag = features[index].tag;
    var feature = features[index].feature;
    tags[tag] = feature;
  }
  this.features[script].tags = tags;
};
FeatureQuery.prototype.getScriptFeatures = function (script) {
  var features = this.features[script];
  if (this.features.hasOwnProperty(script)) return features;
  var scriptFeaturesIndexes = this.getScriptFeaturesIndexes(script);
  if (!scriptFeaturesIndexes) return null;
  var gsub = this.font.tables.gsub;
  features = scriptFeaturesIndexes.map(function (index) {
    return gsub.features[index];
  });
  this.features[script] = features;
  this.mapTagsToFeatures(features, script);
  return features;
};
FeatureQuery.prototype.getSubstitutionType = function (lookup, subtable) {
  var lookupType = lookup.lookupType.toString();
  var substFormat = subtable.substFormat.toString();
  return lookupType + substFormat;
};
FeatureQuery.prototype.getLookupMethod = function (lookup, subtable) {
  var featureQuery = this;
  var substitutionType = this.getSubstitutionType(lookup, subtable);
  switch (substitutionType) {
    case "11":
      return function (glyph) {
        return singleSubstitutionFormat1.apply(featureQuery, [glyph, subtable]);
      };
    case "12":
      return function (glyph) {
        return singleSubstitutionFormat2.apply(featureQuery, [glyph, subtable]);
      };
    case "63":
      return function (contextParams) {
        return chainingSubstitutionFormat3.apply(featureQuery, [contextParams, subtable]);
      };
    case "41":
      return function (contextParams) {
        return ligatureSubstitutionFormat1.apply(featureQuery, [contextParams, subtable]);
      };
    case "21":
      return function (glyph) {
        return decompositionSubstitutionFormat1.apply(featureQuery, [glyph, subtable]);
      };
    default:
      throw new Error(
        "lookupType: " + lookup.lookupType + " - substFormat: " + subtable.substFormat + " is not yet supported",
      );
  }
};
FeatureQuery.prototype.lookupFeature = function (query) {
  var contextParams = query.contextParams;
  var index = contextParams.index;
  var feature = this.getFeature({ tag: query.tag, script: query.script });
  if (!feature)
    return new Error(
      "font '" +
        this.font.names.fullName.en +
        "' doesn't support feature '" +
        query.tag +
        "' for script '" +
        query.script +
        "'.",
    );
  for (
    var featureLookups = this.getFeatureLookups(feature), context = [].concat(contextParams.context), lookupIndex = 0;
    lookupIndex < featureLookups.length;
    lookupIndex++
  )
    for (
      var lookup = featureLookups[lookupIndex], subtables = this.getLookupSubtables(lookup), subtableIndex = 0;
      subtableIndex < subtables.length;
      subtableIndex++
    ) {
      var subtable = subtables[subtableIndex];
      var substitutionType = this.getSubstitutionType(lookup, subtable);
      var lookupMethod = this.getLookupMethod(lookup, subtable);
      var substitution = void 0;
      switch (substitutionType) {
        case "11":
          substitution = lookupMethod(contextParams.current);
          if (substitution) {
            context.splice(index, 1, new SubstitutionAction({ id: 11, tag: query.tag, substitution }));
          }
          break;
        case "12":
          substitution = lookupMethod(contextParams.current);
          if (substitution) {
            context.splice(index, 1, new SubstitutionAction({ id: 12, tag: query.tag, substitution }));
          }
          break;
        case "63":
          substitution = lookupMethod(contextParams);
          if (Array.isArray(substitution) && substitution.length) {
            context.splice(index, 1, new SubstitutionAction({ id: 63, tag: query.tag, substitution }));
          }
          break;
        case "41":
          substitution = lookupMethod(contextParams);
          if (substitution) {
            context.splice(index, 1, new SubstitutionAction({ id: 41, tag: query.tag, substitution }));
          }
          break;
        case "21":
          substitution = lookupMethod(contextParams.current);
          if (substitution) {
            context.splice(index, 1, new SubstitutionAction({ id: 21, tag: query.tag, substitution }));
          }
          break;
      }
      contextParams = new ContextParams(context, index);
      !(Array.isArray(substitution) && !substitution.length) && (substitution = null);
    }
  return context.length ? context : null;
};
FeatureQuery.prototype.supports = function (query) {
  if (!query.script) return false;
  this.getScriptFeatures(query.script);
  var hasScript = this.features.hasOwnProperty(query.script);
  if (!query.tag) return hasScript;
  var hasTag = this.features[query.script].some(function (feature) {
    return feature.tag === query.tag;
  });
  return hasScript && hasTag;
};
FeatureQuery.prototype.getLookupSubtables = function (lookup) {
  return lookup.subtables || null;
};
FeatureQuery.prototype.getLookupByIndex = function (index) {
  var lookups = this.font.tables.gsub.lookups;
  return lookups[index] || null;
};
FeatureQuery.prototype.getFeatureLookups = function (feature) {
  return feature.lookupListIndexes.map(this.getLookupByIndex.bind(this));
};
FeatureQuery.prototype.getFeature = __name(function (query) {
  if (!this.font) return { FAIL: "No font was found" };
  if (!this.features.hasOwnProperty(query.script)) {
    this.getScriptFeatures(query.script);
  }
  var scriptFeatures = this.features[query.script];
  return scriptFeatures
    ? scriptFeatures.tags[query.tag]
      ? this.features[query.script].tags[query.tag]
      : null
    : { FAIL: "No feature for script " + query.script };
}, "getFeature");
function arabicWordStartCheck(contextParams) {
  var current = contextParams.current;
  var previous = contextParams.get(-1);
  return (previous === null && isArabicChar(current)) || (!isArabicChar(previous) && isArabicChar(current));
}
__name(arabicWordStartCheck, "arabicWordStartCheck");
function arabicWordEndCheck(contextParams) {
  var next = contextParams.get(1);
  return next === null || !isArabicChar(next);
}
__name(arabicWordEndCheck, "arabicWordEndCheck");
