var requireDesUtils = __commonJS((exports) => {
  "use strict";

  exports.readUInt32BE = __name(function (bytes, offset) {
    var value = (bytes[0 + offset] << 24) | (bytes[1 + offset] << 16) | (bytes[2 + offset] << 8) | bytes[3 + offset];
    return value >>> 0;
  }, "readUInt32BE");
  exports.writeUInt32BE = __name(function (bytes, value, offset) {
    bytes[0 + offset] = value >>> 24;
    bytes[1 + offset] = (value >>> 16) & 255;
    bytes[2 + offset] = (value >>> 8) & 255;
    bytes[3 + offset] = value & 255;
  }, "writeUInt32BE");
  exports.ip = __name(function (inLeft, inRight, output, outputOffset) {
    for (var outLeft = 0, outRight = 0, bitIndex = 6; bitIndex >= 0; bitIndex -= 2) {
      for (var byteShift = 0; byteShift <= 24; byteShift += 8) {
        outLeft <<= 1;
        outLeft |= (inRight >>> (byteShift + bitIndex)) & 1;
      }
      for (var byteShift = 0; byteShift <= 24; byteShift += 8) {
        outLeft <<= 1;
        outLeft |= (inLeft >>> (byteShift + bitIndex)) & 1;
      }
    }
    for (var bitIndex = 6; bitIndex >= 0; bitIndex -= 2) {
      for (var byteShift = 1; byteShift <= 25; byteShift += 8) {
        outRight <<= 1;
        outRight |= (inRight >>> (byteShift + bitIndex)) & 1;
      }
      for (var byteShift = 1; byteShift <= 25; byteShift += 8) {
        outRight <<= 1;
        outRight |= (inLeft >>> (byteShift + bitIndex)) & 1;
      }
    }
    output[outputOffset + 0] = outLeft >>> 0;
    output[outputOffset + 1] = outRight >>> 0;
  }, "ip");
  exports.rip = __name(function (inLeft, inRight, output, outputOffset) {
    for (var outLeft = 0, outRight = 0, bitIndex = 0; bitIndex < 4; bitIndex++)
      for (var byteShift = 24; byteShift >= 0; byteShift -= 8) {
        outLeft <<= 1;
        outLeft |= (inRight >>> (byteShift + bitIndex)) & 1;
        outLeft <<= 1;
        outLeft |= (inLeft >>> (byteShift + bitIndex)) & 1;
      }
    for (var bitIndex = 4; bitIndex < 8; bitIndex++)
      for (var byteShift = 24; byteShift >= 0; byteShift -= 8) {
        outRight <<= 1;
        outRight |= (inRight >>> (byteShift + bitIndex)) & 1;
        outRight <<= 1;
        outRight |= (inLeft >>> (byteShift + bitIndex)) & 1;
      }
    output[outputOffset + 0] = outLeft >>> 0;
    output[outputOffset + 1] = outRight >>> 0;
  }, "rip");
  exports.pc1 = __name(function (inLeft, inRight, output, outputOffset) {
    for (var outLeft = 0, outRight = 0, bitIndex = 7; bitIndex >= 5; bitIndex--) {
      for (var byteShift = 0; byteShift <= 24; byteShift += 8) {
        outLeft <<= 1;
        outLeft |= (inRight >> (byteShift + bitIndex)) & 1;
      }
      for (var byteShift = 0; byteShift <= 24; byteShift += 8) {
        outLeft <<= 1;
        outLeft |= (inLeft >> (byteShift + bitIndex)) & 1;
      }
    }
    for (var byteShift = 0; byteShift <= 24; byteShift += 8) {
      outLeft <<= 1;
      outLeft |= (inRight >> (byteShift + bitIndex)) & 1;
    }
    for (var bitIndex = 1; bitIndex <= 3; bitIndex++) {
      for (var byteShift = 0; byteShift <= 24; byteShift += 8) {
        outRight <<= 1;
        outRight |= (inRight >> (byteShift + bitIndex)) & 1;
      }
      for (var byteShift = 0; byteShift <= 24; byteShift += 8) {
        outRight <<= 1;
        outRight |= (inLeft >> (byteShift + bitIndex)) & 1;
      }
    }
    for (var byteShift = 0; byteShift <= 24; byteShift += 8) {
      outRight <<= 1;
      outRight |= (inLeft >> (byteShift + bitIndex)) & 1;
    }
    output[outputOffset + 0] = outLeft >>> 0;
    output[outputOffset + 1] = outRight >>> 0;
  }, "pc1");
  exports.r28shl = __name(function (value, shift) {
    return ((value << shift) & 268435455) | (value >>> (28 - shift));
  }, "r28shl");
  var tle = [
    14, 11, 17, 4, 27, 23, 25, 0, 13, 22, 7, 18, 5, 9, 16, 24, 2, 20, 12, 21, 1, 8, 15, 26, 15, 4, 25, 19, 9, 1, 26, 16,
    5, 11, 23, 8, 12, 7, 17, 0, 22, 3, 10, 14, 6, 20, 27, 24,
  ];
  exports.pc2 = __name(function (inLeft, inRight, output, outputOffset) {
    for (var outLeft = 0, outRight = 0, half = tle.length >>> 1, index = 0; index < half; index++) {
      outLeft <<= 1;
      outLeft |= (inLeft >>> tle[index]) & 1;
    }
    for (var index = half; index < tle.length; index++) {
      outRight <<= 1;
      outRight |= (inRight >>> tle[index]) & 1;
    }
    output[outputOffset + 0] = outLeft >>> 0;
    output[outputOffset + 1] = outRight >>> 0;
  }, "pc2");
  exports.expand = __name(function (value, output, outputOffset) {
    var outLeft = 0;
    var outRight = 0;
    outLeft = ((value & 1) << 5) | (value >>> 27);
    for (var shift = 23; shift >= 15; shift -= 4) {
      outLeft <<= 6;
      outLeft |= (value >>> shift) & 63;
    }
    for (var shift = 11; shift >= 3; shift -= 4) {
      outRight |= (value >>> shift) & 63;
      outRight <<= 6;
    }
    outRight |= ((value & 31) << 1) | (value >>> 31);
    output[outputOffset + 0] = outLeft >>> 0;
    output[outputOffset + 1] = outRight >>> 0;
  }, "expand");
  var bbt = [
    14, 0, 4, 15, 13, 7, 1, 4, 2, 14, 15, 2, 11, 13, 8, 1, 3, 10, 10, 6, 6, 12, 12, 11, 5, 9, 9, 5, 0, 3, 7, 8, 4, 15,
    1, 12, 14, 8, 8, 2, 13, 4, 6, 9, 2, 1, 11, 7, 15, 5, 12, 11, 9, 3, 7, 14, 3, 10, 10, 0, 5, 6, 0, 13, 15, 3, 1, 13,
    8, 4, 14, 7, 6, 15, 11, 2, 3, 8, 4, 14, 9, 12, 7, 0, 2, 1, 13, 10, 12, 6, 0, 9, 5, 11, 10, 5, 0, 13, 14, 8, 7, 10,
    11, 1, 10, 3, 4, 15, 13, 4, 1, 2, 5, 11, 8, 6, 12, 7, 6, 12, 9, 0, 3, 5, 2, 14, 15, 9, 10, 13, 0, 7, 9, 0, 14, 9, 6,
    3, 3, 4, 15, 6, 5, 10, 1, 2, 13, 8, 12, 5, 7, 14, 11, 12, 4, 11, 2, 15, 8, 1, 13, 1, 6, 10, 4, 13, 9, 0, 8, 6, 15,
    9, 3, 8, 0, 7, 11, 4, 1, 15, 2, 14, 12, 3, 5, 11, 10, 5, 14, 2, 7, 12, 7, 13, 13, 8, 14, 11, 3, 5, 0, 6, 6, 15, 9,
    0, 10, 3, 1, 4, 2, 7, 8, 2, 5, 12, 11, 1, 12, 10, 4, 14, 15, 9, 10, 3, 6, 15, 9, 0, 0, 6, 12, 10, 11, 1, 7, 13, 13,
    8, 15, 9, 1, 4, 3, 5, 14, 11, 5, 12, 2, 7, 8, 2, 4, 14, 2, 14, 12, 11, 4, 2, 1, 12, 7, 4, 10, 7, 11, 13, 6, 1, 8, 5,
    5, 0, 3, 15, 15, 10, 13, 3, 0, 9, 14, 8, 9, 6, 4, 11, 2, 8, 1, 12, 11, 7, 10, 1, 13, 14, 7, 2, 8, 13, 15, 6, 9, 15,
    12, 0, 5, 9, 6, 10, 3, 4, 0, 5, 14, 3, 12, 10, 1, 15, 10, 4, 15, 2, 9, 7, 2, 12, 6, 9, 8, 5, 0, 6, 13, 1, 3, 13, 4,
    14, 14, 0, 7, 11, 5, 3, 11, 8, 9, 4, 14, 3, 15, 2, 5, 12, 2, 9, 8, 5, 12, 15, 3, 10, 7, 11, 0, 14, 4, 1, 10, 7, 1,
    6, 13, 0, 11, 8, 6, 13, 4, 13, 11, 0, 2, 11, 14, 7, 15, 4, 0, 9, 8, 1, 13, 10, 3, 14, 12, 3, 9, 5, 7, 12, 5, 2, 10,
    15, 6, 8, 1, 6, 1, 6, 4, 11, 11, 13, 13, 8, 12, 1, 3, 4, 7, 10, 14, 7, 10, 9, 15, 5, 6, 0, 8, 15, 0, 14, 5, 2, 9, 3,
    2, 12, 13, 1, 2, 15, 8, 13, 4, 8, 6, 10, 15, 3, 11, 7, 1, 4, 10, 12, 9, 5, 3, 6, 14, 11, 5, 0, 0, 14, 12, 9, 7, 2,
    7, 2, 11, 1, 4, 14, 1, 7, 9, 4, 12, 10, 14, 8, 2, 13, 0, 15, 6, 12, 10, 9, 13, 0, 15, 3, 3, 5, 5, 6, 8, 11,
  ];
  exports.substitute = __name(function (left, right) {
    for (var result = 0, boxIndex = 0; boxIndex < 4; boxIndex++) {
      var chunk = (left >>> (18 - boxIndex * 6)) & 63;
      var boxValue = bbt[boxIndex * 64 + chunk];
      result <<= 4;
      result |= boxValue;
    }
    for (var boxIndex = 0; boxIndex < 4; boxIndex++) {
      var chunk = (right >>> (18 - boxIndex * 6)) & 63;
      var boxValue = bbt[256 + boxIndex * 64 + chunk];
      result <<= 4;
      result |= boxValue;
    }
    return result >>> 0;
  }, "substitute");
  var _bt = [
    16, 25, 12, 11, 3, 20, 4, 15, 31, 17, 9, 6, 27, 14, 1, 22, 30, 24, 8, 18, 0, 5, 29, 23, 13, 19, 2, 26, 10, 21, 28,
    7,
  ];
  exports.permute = __name(function (value) {
    for (var result = 0, i = 0; i < _bt.length; i++) {
      result <<= 1;
      result |= (value >>> _bt[i]) & 1;
    }
    return result >>> 0;
  }, "permute");
  exports.padSplit = __name(function (value, width, chunkSize) {
    for (var binary = value.toString(2); binary.length < width;) binary = "0" + binary;
    for (var chunks = [], i = 0; i < width; i += chunkSize) chunks.push(binary.slice(i, i + chunkSize));
    return chunks.join(" ");
  }, "padSplit");
});
