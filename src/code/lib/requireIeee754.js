var requireIeee754 = __commonJS((YYe) => {
  "use strict";

  YYe.read = function (buffer, offset, isLittleEndian, mantissaLength, byteLength) {
    var exponent;
    var mantissa;
    var exponentLength = byteLength * 8 - mantissaLength - 1;
    var exponentMax = (1 << exponentLength) - 1;
    var exponentBias = exponentMax >> 1;
    var bitCount = -7;
    var index = isLittleEndian ? byteLength - 1 : 0;
    var step = isLittleEndian ? -1 : 1;
    var signByte = buffer[offset + index];
    for (
      index += step, exponent = signByte & ((1 << -bitCount) - 1), signByte >>= -bitCount, bitCount += exponentLength;
      bitCount > 0;
      exponent = exponent * 256 + buffer[offset + index], index += step, bitCount -= 8
    );
    for (
      mantissa = exponent & ((1 << -bitCount) - 1), exponent >>= -bitCount, bitCount += mantissaLength;
      bitCount > 0;
      mantissa = mantissa * 256 + buffer[offset + index], index += step, bitCount -= 8
    );
    if (exponent === 0) exponent = 1 - exponentBias;
    else {
      if (exponent === exponentMax) return mantissa ? NaN : (signByte ? -1 : 1) * (1 / 0);
      mantissa = mantissa + Math.pow(2, mantissaLength);
      exponent = exponent - exponentBias;
    }
    return (signByte ? -1 : 1) * mantissa * Math.pow(2, exponent - mantissaLength);
  };
  YYe.write = function (buffer, value, offset, isLittleEndian, mantissaLength, byteLength) {
    var exponent;
    var mantissa;
    var scale;
    var exponentLength = byteLength * 8 - mantissaLength - 1;
    var exponentMax = (1 << exponentLength) - 1;
    var exponentBias = exponentMax >> 1;
    var rounding = mantissaLength === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0;
    var index = isLittleEndian ? 0 : byteLength - 1;
    var step = isLittleEndian ? 1 : -1;
    var sign = value < 0 || (value === 0 && 1 / value < 0) ? 1 : 0;
    for (
      value = Math.abs(value),
        isNaN(value) || value === 1 / 0
          ? ((mantissa = isNaN(value) ? 1 : 0), (exponent = exponentMax))
          : ((exponent = Math.floor(Math.log(value) / Math.LN2)),
            value * (scale = Math.pow(2, -exponent)) < 1 && (exponent--, (scale *= 2)),
            exponent + exponentBias >= 1
              ? (value += rounding / scale)
              : (value += rounding * Math.pow(2, 1 - exponentBias)),
            value * scale >= 2 && (exponent++, (scale /= 2)),
            exponent + exponentBias >= exponentMax
              ? ((mantissa = 0), (exponent = exponentMax))
              : exponent + exponentBias >= 1
                ? ((mantissa = (value * scale - 1) * Math.pow(2, mantissaLength)), (exponent = exponent + exponentBias))
                : ((mantissa = value * Math.pow(2, exponentBias - 1) * Math.pow(2, mantissaLength)), (exponent = 0)));
      mantissaLength >= 8;
      buffer[offset + index] = mantissa & 255, index += step, mantissa /= 256, mantissaLength -= 8
    );
    for (
      exponent = (exponent << mantissaLength) | mantissa, exponentLength += mantissaLength;
      exponentLength > 0;
      buffer[offset + index] = exponent & 255, index += step, exponent /= 256, exponentLength -= 8
    );
    buffer[offset + index - step] |= sign * 128;
  };
});
