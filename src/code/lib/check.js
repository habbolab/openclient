var check = { fail: fail, argument: argument, assert: argument };
var LIMIT16 = 32768;
var LONG_SIGN_THRESHOLD = 2147483648;
var opentypeDecode = {};
var opentypeEncode = {};
var opentypeSizeOf = {};
function constant(value) {
  return function () {
    return value;
  };
}
__name(constant, "constant");
opentypeEncode.BYTE = function (value) {
  check.argument(value >= 0 && value <= 255, "Byte value should be between 0 and 255.");
  return [value];
};
opentypeSizeOf.BYTE = constant(1);
opentypeEncode.CHAR = function (character) {
  return [character.charCodeAt(0)];
};
opentypeSizeOf.CHAR = constant(1);
opentypeEncode.CHARARRAY = function (text) {
  if (typeof text > "u") {
    text = "";
    console.warn(
      "Undefined CHARARRAY encountered and treated as an empty string. This is probably caused by a missing glyph name.",
    );
  }
  for (var bytes = [], i = 0; i < text.length; i += 1) bytes[i] = text.charCodeAt(i);
  return bytes;
};
opentypeSizeOf.CHARARRAY = function (text) {
  return typeof text > "u" ? 0 : text.length;
};
opentypeEncode.USHORT = function (value) {
  return [(value >> 8) & 255, value & 255];
};
opentypeSizeOf.USHORT = constant(2);
opentypeEncode.SHORT = function (value) {
  if (value >= LIMIT16) {
    value = -(2 * LIMIT16 - value);
  }
  return [(value >> 8) & 255, value & 255];
};
opentypeSizeOf.SHORT = constant(2);
opentypeEncode.UINT24 = function (value) {
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};
opentypeSizeOf.UINT24 = constant(3);
opentypeEncode.ULONG = function (value) {
  return [(value >> 24) & 255, (value >> 16) & 255, (value >> 8) & 255, value & 255];
};
opentypeSizeOf.ULONG = constant(4);
opentypeEncode.LONG = function (value) {
  if (value >= LONG_SIGN_THRESHOLD) {
    value = -(2 * LONG_SIGN_THRESHOLD - value);
  }
  return [(value >> 24) & 255, (value >> 16) & 255, (value >> 8) & 255, value & 255];
};
opentypeSizeOf.LONG = constant(4);
opentypeEncode.FIXED = opentypeEncode.ULONG;
opentypeSizeOf.FIXED = opentypeSizeOf.ULONG;
opentypeEncode.FWORD = opentypeEncode.SHORT;
opentypeSizeOf.FWORD = opentypeSizeOf.SHORT;
opentypeEncode.UFWORD = opentypeEncode.USHORT;
opentypeSizeOf.UFWORD = opentypeSizeOf.USHORT;
opentypeEncode.LONGDATETIME = function (value) {
  return [0, 0, 0, 0, (value >> 24) & 255, (value >> 16) & 255, (value >> 8) & 255, value & 255];
};
opentypeSizeOf.LONGDATETIME = constant(8);
opentypeEncode.TAG = function (tag) {
  check.argument(tag.length === 4, "Tag should be exactly 4 ASCII characters.");
  return [tag.charCodeAt(0), tag.charCodeAt(1), tag.charCodeAt(2), tag.charCodeAt(3)];
};
opentypeSizeOf.TAG = constant(4);
opentypeEncode.Card8 = opentypeEncode.BYTE;
opentypeSizeOf.Card8 = opentypeSizeOf.BYTE;
opentypeEncode.Card16 = opentypeEncode.USHORT;
opentypeSizeOf.Card16 = opentypeSizeOf.USHORT;
opentypeEncode.OffSize = opentypeEncode.BYTE;
opentypeSizeOf.OffSize = opentypeSizeOf.BYTE;
opentypeEncode.SID = opentypeEncode.USHORT;
opentypeSizeOf.SID = opentypeSizeOf.USHORT;
opentypeEncode.NUMBER = function (value) {
  return value >= -107 && value <= 107
    ? [value + 139]
    : value >= 108 && value <= 1131
      ? ((value = value - 108), [(value >> 8) + 247, value & 255])
      : value >= -1131 && value <= -108
        ? ((value = -value - 108), [(value >> 8) + 251, value & 255])
        : value >= -32768 && value <= 32767
          ? opentypeEncode.NUMBER16(value)
          : opentypeEncode.NUMBER32(value);
};
opentypeSizeOf.NUMBER = function (value) {
  return opentypeEncode.NUMBER(value).length;
};
opentypeEncode.NUMBER16 = function (value) {
  return [28, (value >> 8) & 255, value & 255];
};
opentypeSizeOf.NUMBER16 = constant(3);
opentypeEncode.NUMBER32 = function (value) {
  return [29, (value >> 24) & 255, (value >> 16) & 255, (value >> 8) & 255, value & 255];
};
opentypeSizeOf.NUMBER32 = constant(5);
opentypeEncode.REAL = function (value) {
  var text = value.toString();
  var match = /\.(\d*?)(?:9{5,20}|0{5,20})\d{0,2}(?:e(.+)|$)/.exec(text);
  if (match) {
    var scale = parseFloat("1e" + ((match[2] ? +match[2] : 0) + match[1].length));
    text = (Math.round(value * scale) / scale).toString();
  }
  for (var encoded = "", index = 0, length = text.length; index < length; index += 1) {
    var character = text[index];
    if (character === "e") {
      encoded += text[++index] === "-" ? "c" : "b";
    } else {
      if (character === ".") {
        encoded += "a";
      } else {
        if (character === "-") {
          encoded += "e";
        } else {
          encoded += character;
        }
      }
    }
  }
  encoded += encoded.length & 1 ? "f" : "ff";
  for (var bytes = [30], i = 0, encodedLength = encoded.length; i < encodedLength; i += 2)
    bytes.push(parseInt(encoded.substr(i, 2), 16));
  return bytes;
};
opentypeSizeOf.REAL = function (value) {
  return opentypeEncode.REAL(value).length;
};
opentypeEncode.NAME = opentypeEncode.CHARARRAY;
opentypeSizeOf.NAME = opentypeSizeOf.CHARARRAY;
opentypeEncode.STRING = opentypeEncode.CHARARRAY;
opentypeSizeOf.STRING = opentypeSizeOf.CHARARRAY;
opentypeDecode.UTF8 = function (dataView, offset, byteLength) {
  for (var codes = [], charCount = byteLength, index = 0; index < charCount; index++, offset += 1)
    codes[index] = dataView.getUint8(offset);
  return String.fromCharCode.apply(null, codes);
};
opentypeDecode.UTF16 = function (dataView, offset, byteLength) {
  for (var codes = [], charCount = byteLength / 2, index = 0; index < charCount; index++, offset += 2)
    codes[index] = dataView.getUint16(offset);
  return String.fromCharCode.apply(null, codes);
};
opentypeEncode.UTF16 = function (text) {
  for (var bytes = [], i = 0; i < text.length; i += 1) {
    var charCode = text.charCodeAt(i);
    bytes[bytes.length] = (charCode >> 8) & 255;
    bytes[bytes.length] = charCode & 255;
  }
  return bytes;
};
opentypeSizeOf.UTF16 = function (text) {
  return text.length * 2;
};
