var sampleOffsets = Object.freeze([0.125, 0.375, 0.625, 0.875]);
function rasterizeAir32NormalImp1(glyph, { sampleMasks, width, height, originX, baselineY, size, emSquare }) {
  validateRasterArguments(glyph, { sampleMasks, width, height, originX, baselineY, size, emSquare });
  if (glyph.pathType !== 0)
    throw new RangeError("exact AIR32 NORMAL rasterization currently supports filled IMP1 paths");
  let scale = (20 * (size / emSquare)) / glyph.normalizationFactor;
  let lines = transformLineCommands(glyph, originX, baselineY, scale);
  if (lines.length === 0) return sampleMasks;
  let { firstX, lastX, firstY, lastY } = rasterBounds(lines, width, height);
  for (let i = firstY; i < lastY; i++)
    for (let j = firstX; j < lastX; j++) {
      let mask = 0;
      let bit = 1;
      for (let sampleOffsetY of sampleOffsets) {
        let y = i + sampleOffsetY;
        for (let sampleOffsetX of sampleOffsets) {
          if (hasNonZeroWinding(lines, j + sampleOffsetX, y)) {
            mask |= bit;
          }
          bit <<= 1;
        }
      }
      sampleMasks[i * width + j] |= mask;
    }
  return sampleMasks;
}
__name(rasterizeAir32NormalImp1, "rasterizeAir32NormalImp1");
function rasterizeAirLowNormalImp1(glyph, { coverage, width, height, originX, baselineY, size, emSquare }) {
  validateLowRasterArguments(glyph, { coverage, width, height, originX, baselineY, size, emSquare });
  validateLineOnlyImp1(glyph);
  let scale = (20 * (size / emSquare)) / glyph.normalizationFactor;
  let lines = transformLineCommands(glyph, originX, baselineY, scale);
  if (lines.length === 0) return coverage;
  let { firstX, lastX, firstY, lastY } = rasterBounds(lines, width, height);
  for (let i = firstY; i < lastY; i++) {
    let sampleY = i + 0.5;
    for (let j = firstX; j < lastX; j++)
      if (hasNonZeroWinding(lines, j + 0.5, sampleY)) {
        coverage[i * width + j] = 255;
      }
  }
  return coverage;
}
__name(rasterizeAirLowNormalImp1, "rasterizeAirLowNormalImp1");
function normalSampleMaskCount(mask) {
  if (!Number.isSafeInteger(mask) || mask < 0 || mask > 65535)
    throw new RangeError("NORMAL sample mask must be an unsigned 16-bit integer");
  let count = mask;
  count = count - ((count >>> 1) & 21845);
  count = (count & 13107) + ((count >>> 2) & 13107);
  count = (count + (count >>> 4)) & 3855;
  return (count + (count >>> 8)) & 31;
}
__name(normalSampleMaskCount, "normalSampleMaskCount");
function transformLineCommands(glyph, originX, baselineY, scale) {
  let lines = [];
  let start = null;
  for (let command of glyph.commands) {
    let point = {
      x: originX + (command.x - glyph.referenceX) * scale,
      y: baselineY + (glyph.referenceY - command.y) * scale,
    };
    if (command.opcode === 0) {
      start = point;
      continue;
    }
    if (command.opcode === 2)
      throw new RangeError("exact AIR32 NORMAL rasterization currently requires line-only IMP1 outlines");
    if (command.opcode !== 1) throw new RangeError(`unsupported IMP1 opcode ${command.opcode}`);
    if (start === null) throw new Error("IMP1 line command precedes its move command");
    lines.push({ fromX: start.x, fromY: start.y, toX: point.x, toY: point.y });
    start = point;
  }
  return lines;
}
__name(transformLineCommands, "transformLineCommands");
function rasterBounds(lines, width, height) {
  let minX = 1 / 0;
  let maxX = -1 / 0;
  let minY = 1 / 0;
  let maxY = -1 / 0;
  for (let line of lines) {
    minX = Math.min(minX, line.fromX, line.toX);
    maxX = Math.max(maxX, line.fromX, line.toX);
    minY = Math.min(minY, line.fromY, line.toY);
    maxY = Math.max(maxY, line.fromY, line.toY);
  }
  return {
    firstX: Math.max(0, Math.floor(minX) - 1),
    lastX: Math.min(width, Math.ceil(maxX) + 1),
    firstY: Math.max(0, Math.floor(minY) - 1),
    lastY: Math.min(height, Math.ceil(maxY) + 1),
  };
}
__name(rasterBounds, "rasterBounds");
function hasNonZeroWinding(lines, x, y) {
  let winding = 0;
  for (let line of lines) {
    let dx = line.toX - line.fromX;
    let dy = line.toY - line.fromY;
    let cross = dx * (y - line.fromY) - (x - line.fromX) * dy;
    if (line.fromY <= y) {
      if (line.toY > y && cross > 0) {
        winding++;
      }
    } else {
      if (line.toY <= y && cross < 0) {
        winding--;
      }
    }
  }
  return winding !== 0;
}
__name(hasNonZeroWinding, "hasNonZeroWinding");
function validateRasterArguments(glyph, options) {
  if (
    !glyph ||
    !Array.isArray(glyph.commands) ||
    !Number.isFinite(glyph.normalizationFactor) ||
    glyph.normalizationFactor === 0 ||
    !Number.isFinite(glyph.referenceX) ||
    !Number.isFinite(glyph.referenceY)
  )
    throw new TypeError("imp1 must be a parsed, normalized IMP1 glyph");
  let { sampleMasks, width, height } = options;
  if (
    !(sampleMasks instanceof Uint16Array) ||
    !Number.isSafeInteger(width) ||
    width <= 0 ||
    !Number.isSafeInteger(height) ||
    height <= 0 ||
    sampleMasks.length !== width * height
  )
    throw new TypeError("sampleMasks must be a width-by-height Uint16Array");
  for (let key of ["originX", "baselineY", "size", "emSquare"])
    if (!Number.isFinite(options[key])) throw new TypeError(`${key} must be finite`);
  if (options.size <= 0 || options.emSquare <= 0) throw new RangeError("size and emSquare must be positive");
}
__name(validateRasterArguments, "validateRasterArguments");
function validateLowRasterArguments(glyph, options) {
  if (
    !glyph ||
    !Array.isArray(glyph.commands) ||
    !Number.isFinite(glyph.normalizationFactor) ||
    glyph.normalizationFactor === 0 ||
    !Number.isFinite(glyph.referenceX) ||
    !Number.isFinite(glyph.referenceY)
  )
    throw new TypeError("imp1 must be a parsed, normalized IMP1 glyph");
  let { coverage, width, height } = options;
  if (
    !(coverage instanceof Uint8Array) ||
    !Number.isSafeInteger(width) ||
    width <= 0 ||
    !Number.isSafeInteger(height) ||
    height <= 0 ||
    coverage.length !== width * height
  )
    throw new TypeError("coverage must be a width-by-height Uint8Array");
  for (let key of ["originX", "baselineY", "size", "emSquare"])
    if (!Number.isFinite(options[key])) throw new TypeError(`${key} must be finite`);
  if (options.size <= 0 || options.emSquare <= 0) throw new RangeError("size and emSquare must be positive");
}
__name(validateLowRasterArguments, "validateLowRasterArguments");
function validateLineOnlyImp1(glyph) {
  if (glyph.pathType !== 0)
    throw new RangeError("exact AIR LOW NORMAL rasterization currently supports filled IMP1 paths");
}
__name(validateLineOnlyImp1, "validateLineOnlyImp1");
function createAir32RetainedBitmap(width, height) {
  if (!Number.isSafeInteger(width) || width < 1 || !Number.isSafeInteger(height) || height < 1)
    throw new RangeError("retained bitmap dimensions must be positive integers");
  return new Uint8ClampedArray(width * height * 4);
}
__name(createAir32RetainedBitmap, "createAir32RetainedBitmap");
function compositeAir32RetainedCoverage(destination, offset, color, coverage) {
  if (!(destination instanceof Uint8Array || destination instanceof Uint8ClampedArray))
    throw new TypeError("destination must be an 8-bit typed array");
  if (!Number.isSafeInteger(offset) || offset < 0 || offset + 3 >= destination.length)
    throw new RangeError("retained destination offset is out of bounds");
  if (!Number.isInteger(coverage) || coverage < 0 || coverage > 255)
    throw new RangeError("coverage must be an 8-bit integer");
  if (coverage === 0) return;
  let premultiplied = premultiplyAir32Color(color);
  let alpha = premultiplied[3];
  for (let i = 0; i < 3; i++)
    destination[offset + i] = blendAir32Component(destination[offset + i], premultiplied[i], alpha, coverage);
  destination[offset + 3] = blendAir32Component(destination[offset + 3], alpha, alpha, coverage);
}
__name(compositeAir32RetainedCoverage, "compositeAir32RetainedCoverage");
function setAir32NormalRetainedCoverage(destination, offset, color, coverage) {
  if (!(destination instanceof Uint8Array || destination instanceof Uint8ClampedArray))
    throw new TypeError("destination must be an 8-bit typed array");
  if (!Number.isSafeInteger(offset) || offset < 0 || offset + 3 >= destination.length)
    throw new RangeError("retained destination offset is out of bounds");
  if (!Number.isInteger(coverage) || coverage < 0 || coverage > 255)
    throw new RangeError("coverage must be an 8-bit integer");
  if (coverage === 0) return;
  let foreground = normalizeOpaqueForeground(color);
  destination[offset] = (foreground[0] * (coverage + 1)) >> 8;
  destination[offset + 1] = (foreground[1] * (coverage + 1)) >> 8;
  destination[offset + 2] = (foreground[2] * (coverage + 1)) >> 8;
  destination[offset + 3] = coverage;
}
__name(setAir32NormalRetainedCoverage, "setAir32NormalRetainedCoverage");
function compositeAir32RetainedToOpaque(retained, background) {
  if (!(retained instanceof Uint8Array || retained instanceof Uint8ClampedArray) || retained.length % 4 !== 0)
    throw new TypeError("retained must contain premultiplied RGBA bytes");
  let backgroundBytes = normalizeOpaqueBackground(background);
  let uint8ClampedArray = new Uint8ClampedArray(retained.length);
  for (let i = 0; i < retained.length; i += 4) {
    let inverseAlpha = 256 - retained[i + 3];
    for (let j = 0; j < 3; j++)
      uint8ClampedArray[i + j] = Math.min(255, retained[i + j] + ((backgroundBytes[j] * inverseAlpha) >> 8));
    uint8ClampedArray[i + 3] = 255;
  }
  return uint8ClampedArray;
}
__name(compositeAir32RetainedToOpaque, "compositeAir32RetainedToOpaque");
function normalizeOpaqueForeground(color) {
  if (
    (!Array.isArray(color) && !ArrayBuffer.isView(color)) ||
    color.length !== 4 ||
    [...color].some((channel) => !Number.isInteger(channel) || channel < 0 || channel > 255)
  )
    throw new RangeError("foreground must contain RGBA bytes");
  if (color[3] !== 255) throw new RangeError("exact AIR32 NORMAL retained rendering requires opaque text");
  return color;
}
__name(normalizeOpaqueForeground, "normalizeOpaqueForeground");
function normalizeOpaqueBackground(color) {
  if (
    (!Array.isArray(color) && !ArrayBuffer.isView(color)) ||
    color.length !== 4 ||
    [...color].some((channel) => !Number.isInteger(channel) || channel < 0 || channel > 255)
  )
    throw new RangeError("background must contain RGBA bytes");
  if (color[3] !== 255) throw new RangeError("retained destination background must be opaque");
  return color;
}
__name(normalizeOpaqueBackground, "normalizeOpaqueBackground");
