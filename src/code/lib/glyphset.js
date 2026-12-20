var glyphset = {
  GlyphSet: GlyphSet,
  glyphLoader: glyphLoader,
  ttfGlyphLoader: ttfGlyphLoader,
  cffGlyphLoader: cffGlyphLoader,
};
function deepArrayEquals(left, right) {
  if (left === right) return true;
  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length) return false;
    for (var index = 0; index < left.length; index += 1) if (!deepArrayEquals(left[index], right[index])) return false;
    return true;
  } else return false;
}
__name(deepArrayEquals, "equals");
function calcCFFSubroutineBias(subrs) {
  var bias;
  if (subrs.length < 1240) {
    bias = 107;
  } else {
    if (subrs.length < 33900) {
      bias = 1131;
    } else {
      bias = 32768;
    }
  }
  return bias;
}
__name(calcCFFSubroutineBias, "calcCFFSubroutineBias");
function parseCFFIndex(data, start, conversion) {
  var offsets = [];
  var objects = [];
  var card16 = opentypeParse.getCard16(data, start);
  var objectsOffset;
  var endOffset;
  if (card16 !== 0) {
    var byte = opentypeParse.getByte(data, start + 2);
    objectsOffset = start + (card16 + 1) * byte + 2;
    for (var offsetPosition = start + 3, entryIndex = 0; entryIndex < card16 + 1; entryIndex += 1) {
      offsets.push(opentypeParse.getOffset(data, offsetPosition, byte));
      offsetPosition += byte;
    }
    endOffset = objectsOffset + offsets[card16];
  } else endOffset = start + 2;
  for (var objectIndex = 0; objectIndex < offsets.length - 1; objectIndex += 1) {
    var object = opentypeParse.getBytes(
      data,
      objectsOffset + offsets[objectIndex],
      objectsOffset + offsets[objectIndex + 1],
    );
    if (conversion) {
      object = conversion(object);
    }
    objects.push(object);
  }
  return { objects, startOffset: start, endOffset };
}
__name(parseCFFIndex, "parseCFFIndex");
function parseCFFIndexLowMemory(data, start) {
  var offsets = [];
  var card16 = opentypeParse.getCard16(data, start);
  var objectsOffset;
  var endOffset;
  if (card16 !== 0) {
    var byte = opentypeParse.getByte(data, start + 2);
    objectsOffset = start + (card16 + 1) * byte + 2;
    for (var offsetPosition = start + 3, entryIndex = 0; entryIndex < card16 + 1; entryIndex += 1) {
      offsets.push(opentypeParse.getOffset(data, offsetPosition, byte));
      offsetPosition += byte;
    }
    endOffset = objectsOffset + offsets[card16];
  } else endOffset = start + 2;
  return { offsets, startOffset: start, endOffset };
}
__name(parseCFFIndexLowMemory, "parseCFFIndexLowMemory");
function getCffIndexObject(index, offsets, data, start, conversion) {
  var card16 = opentypeParse.getCard16(data, start);
  var objectsOffset = 0;
  if (card16 !== 0) {
    var byte = opentypeParse.getByte(data, start + 2);
    objectsOffset = start + (card16 + 1) * byte + 2;
  }
  var object = opentypeParse.getBytes(data, objectsOffset + offsets[index], objectsOffset + offsets[index + 1]);
  if (conversion) {
    object = conversion(object);
  }
  return object;
}
__name(getCffIndexObject, "getCffIndexObject");
function parseFloatOperand(parser) {
  for (
    var text = "",
      endNibble = 15,
      nibbles = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "E", "E-", null, "-"];
    ;
  ) {
    var byteValue = parser.parseByte();
    var highNibble = byteValue >> 4;
    var lowNibble = byteValue & 15;
    if (highNibble === endNibble || ((text += nibbles[highNibble]), lowNibble === endNibble)) break;
    text += nibbles[lowNibble];
  }
  return parseFloat(text);
}
__name(parseFloatOperand, "parseFloatOperand");
function parseOperand(parser, leadByte) {
  var byte1;
  var byte2;
  var byte3;
  var byte4;
  if (leadByte === 28) {
    byte1 = parser.parseByte();
    byte2 = parser.parseByte();
    return (byte1 << 8) | byte2;
  }
  if (leadByte === 29) {
    byte1 = parser.parseByte();
    byte2 = parser.parseByte();
    byte3 = parser.parseByte();
    byte4 = parser.parseByte();
    return (byte1 << 24) | (byte2 << 16) | (byte3 << 8) | byte4;
  }
  if (leadByte === 30) return parseFloatOperand(parser);
  if (leadByte >= 32 && leadByte <= 246) return leadByte - 139;
  if (leadByte >= 247 && leadByte <= 250) {
    byte1 = parser.parseByte();
    return (leadByte - 247) * 256 + byte1 + 108;
  }
  if (leadByte >= 251 && leadByte <= 254) {
    byte1 = parser.parseByte();
    return -(leadByte - 251) * 256 - byte1 - 108;
  }
  throw new Error("Invalid b0 " + leadByte);
}
__name(parseOperand, "parseOperand");
function entriesToObject(entries) {
  for (var result = {}, entryIndex = 0; entryIndex < entries.length; entryIndex += 1) {
    var key = entries[entryIndex][0];
    var operands = entries[entryIndex][1];
    var value = void 0;
    if (operands.length === 1) {
      value = operands[0];
    } else {
      value = operands;
    }
    if (result.hasOwnProperty(key) && !isNaN(result[key]))
      throw new Error("Object " + result + " already has key " + key);
    result[key] = value;
  }
  return result;
}
__name(entriesToObject, "entriesToObject");
function parseCFFDict(data, start, end) {
  start = start !== void 0 ? start : 0;
  var parser = new opentypeParse.Parser(data, start);
  var entries = [];
  var operands = [];
  for (end = end !== void 0 ? end : data.length; parser.relativeOffset < end;) {
    var operator = parser.parseByte();
    if (operator <= 21) {
      if (operator === 12) {
        operator = 1200 + parser.parseByte();
      }
      entries.push([operator, operands]);
      operands = [];
    } else {
      operands.push(parseOperand(parser, operator));
    }
  }
  return entriesToObject(entries);
}
__name(parseCFFDict, "parseCFFDict");
function getCFFString(strings, sid) {
  if (sid <= 390) {
    sid = cffStandardStrings[sid];
  } else {
    sid = strings[sid - 391];
  }
  return sid;
}
__name(getCFFString, "getCFFString");
function interpretDict(dict, meta, strings) {
  for (var result = {}, value, metaIndex = 0; metaIndex < meta.length; metaIndex += 1) {
    var entryMeta = meta[metaIndex];
    if (Array.isArray(entryMeta.type)) {
      var values = [];
      values.length = entryMeta.type.length;
      for (var valueIndex = 0; valueIndex < entryMeta.type.length; valueIndex++) {
        value = dict[entryMeta.op] !== void 0 ? dict[entryMeta.op][valueIndex] : void 0;
        if (value === void 0) {
          value =
            entryMeta.value !== void 0 && entryMeta.value[valueIndex] !== void 0 ? entryMeta.value[valueIndex] : null;
        }
        if (entryMeta.type[valueIndex] === "SID") {
          value = getCFFString(strings, value);
        }
        values[valueIndex] = value;
      }
      result[entryMeta.name] = values;
    } else {
      value = dict[entryMeta.op];
      if (value === void 0) {
        value = entryMeta.value !== void 0 ? entryMeta.value : null;
      }
      if (entryMeta.type === "SID") {
        value = getCFFString(strings, value);
      }
      result[entryMeta.name] = value;
    }
  }
  return result;
}
__name(interpretDict, "interpretDict");
function parseCFFHeader(data, start) {
  var header = {};
  header.formatMajor = opentypeParse.getCard8(data, start);
  header.formatMinor = opentypeParse.getCard8(data, start + 1);
  header.size = opentypeParse.getCard8(data, start + 2);
  header.offsetSize = opentypeParse.getCard8(data, start + 3);
  header.startOffset = start;
  header.endOffset = start + 4;
  return header;
}
__name(parseCFFHeader, "parseCFFHeader");
