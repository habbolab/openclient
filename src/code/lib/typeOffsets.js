var typeOffsets = { byte: 1, uShort: 2, short: 2, uLong: 4, fixed: 4, longDateTime: 8, tag: 4 };
function Parser(data, offset) {
  this.data = data;
  this.offset = offset;
  this.relativeOffset = 0;
}
__name(Parser, "Parser");
Parser.prototype.parseByte = function () {
  var uint8 = this.data.getUint8(this.offset + this.relativeOffset);
  this.relativeOffset += 1;
  return uint8;
};
Parser.prototype.parseChar = function () {
  var int8 = this.data.getInt8(this.offset + this.relativeOffset);
  this.relativeOffset += 1;
  return int8;
};
Parser.prototype.parseCard8 = Parser.prototype.parseByte;
Parser.prototype.parseUShort = function () {
  var uint16 = this.data.getUint16(this.offset + this.relativeOffset);
  this.relativeOffset += 2;
  return uint16;
};
Parser.prototype.parseCard16 = Parser.prototype.parseUShort;
Parser.prototype.parseSID = Parser.prototype.parseUShort;
Parser.prototype.parseOffset16 = Parser.prototype.parseUShort;
Parser.prototype.parseShort = function () {
  var int16 = this.data.getInt16(this.offset + this.relativeOffset);
  this.relativeOffset += 2;
  return int16;
};
Parser.prototype.parseF2Dot14 = function () {
  var value = this.data.getInt16(this.offset + this.relativeOffset) / 16384;
  this.relativeOffset += 2;
  return value;
};
Parser.prototype.parseULong = function () {
  var uLong = getULong(this.data, this.offset + this.relativeOffset);
  this.relativeOffset += 4;
  return uLong;
};
Parser.prototype.parseOffset32 = Parser.prototype.parseULong;
Parser.prototype.parseFixed = function () {
  var fixed = getFixed(this.data, this.offset + this.relativeOffset);
  this.relativeOffset += 4;
  return fixed;
};
Parser.prototype.parseString = function (length) {
  var data = this.data;
  var start = this.offset + this.relativeOffset;
  var string = "";
  this.relativeOffset += length;
  for (var index = 0; index < length; index++) string += String.fromCharCode(data.getUint8(start + index));
  return string;
};
Parser.prototype.parseTag = function () {
  return this.parseString(4);
};
Parser.prototype.parseLongDateTime = function () {
  var time = getULong(this.data, this.offset + this.relativeOffset + 4);
  time -= 2082844800;
  this.relativeOffset += 8;
  return time;
};
Parser.prototype.parseVersion = function (divisor) {
  var uShort = getUShort(this.data, this.offset + this.relativeOffset);
  var minorUShort = getUShort(this.data, this.offset + this.relativeOffset + 2);
  this.relativeOffset += 4;
  if (divisor === void 0) {
    divisor = 4096;
  }
  return uShort + minorUShort / divisor / 10;
};
Parser.prototype.skip = function (type, count) {
  if (count === void 0) {
    count = 1;
  }
  this.relativeOffset += typeOffsets[type] * count;
};
Parser.prototype.parseULongList = function (count) {
  if (count === void 0) {
    count = this.parseULong();
  }
  for (
    var list = new Array(count), data = this.data, position = this.offset + this.relativeOffset, index = 0;
    index < count;
    index++
  ) {
    list[index] = data.getUint32(position);
    position += 4;
  }
  this.relativeOffset += count * 4;
  return list;
};
Parser.prototype.parseOffset16List = Parser.prototype.parseUShortList = function (count) {
  if (count === void 0) {
    count = this.parseUShort();
  }
  for (
    var list = new Array(count), data = this.data, position = this.offset + this.relativeOffset, index = 0;
    index < count;
    index++
  ) {
    list[index] = data.getUint16(position);
    position += 2;
  }
  this.relativeOffset += count * 2;
  return list;
};
Parser.prototype.parseShortList = function (count) {
  for (
    var list = new Array(count), data = this.data, position = this.offset + this.relativeOffset, index = 0;
    index < count;
    index++
  ) {
    list[index] = data.getInt16(position);
    position += 2;
  }
  this.relativeOffset += count * 2;
  return list;
};
Parser.prototype.parseByteList = function (count) {
  for (
    var list = new Array(count), data = this.data, position = this.offset + this.relativeOffset, index = 0;
    index < count;
    index++
  )
    list[index] = data.getUint8(position++);
  this.relativeOffset += count;
  return list;
};
Parser.prototype.parseList = function (count, itemParser) {
  if (!itemParser) {
    itemParser = count;
    count = this.parseUShort();
  }
  for (var list = new Array(count), index = 0; index < count; index++) list[index] = itemParser.call(this);
  return list;
};
Parser.prototype.parseList32 = function (count, itemParser) {
  if (!itemParser) {
    itemParser = count;
    count = this.parseULong();
  }
  for (var list = new Array(count), index = 0; index < count; index++) list[index] = itemParser.call(this);
  return list;
};
Parser.prototype.parseRecordList = function (count, recordDescription) {
  if (!recordDescription) {
    recordDescription = count;
    count = this.parseUShort();
  }
  for (var records = new Array(count), keys = Object.keys(recordDescription), index = 0; index < count; index++) {
    for (var record = {}, keyIndex = 0; keyIndex < keys.length; keyIndex++) {
      var key = keys[keyIndex];
      var fieldParser = recordDescription[key];
      record[key] = fieldParser.call(this);
    }
    records[index] = record;
  }
  return records;
};
Parser.prototype.parseRecordList32 = function (count, recordDescription) {
  if (!recordDescription) {
    recordDescription = count;
    count = this.parseULong();
  }
  for (var records = new Array(count), keys = Object.keys(recordDescription), index = 0; index < count; index++) {
    for (var record = {}, keyIndex = 0; keyIndex < keys.length; keyIndex++) {
      var key = keys[keyIndex];
      var fieldParser = recordDescription[key];
      record[key] = fieldParser.call(this);
    }
    records[index] = record;
  }
  return records;
};
Parser.prototype.parseStruct = function (description) {
  if (typeof description == "function") return description.call(this);
  for (var keys = Object.keys(description), struct = {}, index = 0; index < keys.length; index++) {
    var key = keys[index];
    var fieldParser = description[key];
    struct[key] = fieldParser.call(this);
  }
  return struct;
};
Parser.prototype.parseValueRecord = function (valueFormat) {
  if (valueFormat === void 0) {
    valueFormat = this.parseUShort();
  }
  if (valueFormat !== 0) {
    var record = {};
    if (valueFormat & 1) {
      record.xPlacement = this.parseShort();
    }
    if (valueFormat & 2) {
      record.yPlacement = this.parseShort();
    }
    if (valueFormat & 4) {
      record.xAdvance = this.parseShort();
    }
    if (valueFormat & 8) {
      record.yAdvance = this.parseShort();
    }
    if (valueFormat & 16) {
      record.xPlaDevice = void 0;
      this.parseShort();
    }
    if (valueFormat & 32) {
      record.yPlaDevice = void 0;
      this.parseShort();
    }
    if (valueFormat & 64) {
      record.xAdvDevice = void 0;
      this.parseShort();
    }
    if (valueFormat & 128) {
      record.yAdvDevice = void 0;
      this.parseShort();
    }
    return record;
  }
};
Parser.prototype.parseValueRecordList = function () {
  for (
    var valueFormat = this.parseUShort(), count = this.parseUShort(), list = new Array(count), index = 0;
    index < count;
    index++
  )
    list[index] = this.parseValueRecord(valueFormat);
  return list;
};
Parser.prototype.parsePointer = function (description) {
  var pointerOffset = this.parseOffset16();
  if (pointerOffset > 0) return new Parser(this.data, this.offset + pointerOffset).parseStruct(description);
};
Parser.prototype.parsePointer32 = function (description) {
  var pointerOffset = this.parseOffset32();
  if (pointerOffset > 0) return new Parser(this.data, this.offset + pointerOffset).parseStruct(description);
};
Parser.prototype.parseListOfLists = function (itemParser) {
  for (
    var listOffsets = this.parseOffset16List(),
      length = listOffsets.length,
      relativeOffset = this.relativeOffset,
      lists = new Array(length),
      index = 0;
    index < length;
    index++
  ) {
    var listOffset = listOffsets[index];
    if (listOffset === 0) {
      lists[index] = void 0;
      continue;
    }
    this.relativeOffset = listOffset;
    if (itemParser) {
      for (
        var itemOffsets = this.parseOffset16List(), list = new Array(itemOffsets.length), itemIndex = 0;
        itemIndex < itemOffsets.length;
        itemIndex++
      ) {
        this.relativeOffset = listOffset + itemOffsets[itemIndex];
        list[itemIndex] = itemParser.call(this);
      }
      lists[index] = list;
    } else lists[index] = this.parseUShortList();
  }
  this.relativeOffset = relativeOffset;
  return lists;
};
Parser.prototype.parseCoverage = function () {
  var start = this.offset + this.relativeOffset;
  var format = this.parseUShort();
  var count = this.parseUShort();
  if (format === 1) return { format: 1, glyphs: this.parseUShortList(count) };
  if (format === 2) {
    for (var ranges = new Array(count), index = 0; index < count; index++)
      ranges[index] = { start: this.parseUShort(), end: this.parseUShort(), index: this.parseUShort() };
    return { format: 2, ranges };
  }
  throw new Error("0x" + start.toString(16) + ": Coverage format must be 1 or 2.");
};
Parser.prototype.parseClassDef = function () {
  var start = this.offset + this.relativeOffset;
  var format = this.parseUShort();
  if (format === 1) return { format: 1, startGlyph: this.parseUShort(), classes: this.parseUShortList() };
  if (format === 2)
    return {
      format: 2,
      ranges: this.parseRecordList({ start: Parser.uShort, end: Parser.uShort, classId: Parser.uShort }),
    };
  throw new Error("0x" + start.toString(16) + ": ClassDef format must be 1 or 2.");
};
Parser.list = function (count, itemParser) {
  return function () {
    return this.parseList(count, itemParser);
  };
};
Parser.list32 = function (count, itemParser) {
  return function () {
    return this.parseList32(count, itemParser);
  };
};
Parser.recordList = function (count, recordDescription) {
  return function () {
    return this.parseRecordList(count, recordDescription);
  };
};
Parser.recordList32 = function (count, recordDescription) {
  return function () {
    return this.parseRecordList32(count, recordDescription);
  };
};
Parser.pointer = function (description) {
  return function () {
    return this.parsePointer(description);
  };
};
Parser.pointer32 = function (description) {
  return function () {
    return this.parsePointer32(description);
  };
};
Parser.tag = Parser.prototype.parseTag;
Parser.byte = Parser.prototype.parseByte;
Parser.uShort = Parser.offset16 = Parser.prototype.parseUShort;
Parser.uShortList = Parser.prototype.parseUShortList;
Parser.uLong = Parser.offset32 = Parser.prototype.parseULong;
Parser.uLongList = Parser.prototype.parseULongList;
Parser.struct = Parser.prototype.parseStruct;
Parser.coverage = Parser.prototype.parseCoverage;
Parser.classDef = Parser.prototype.parseClassDef;
