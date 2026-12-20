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
  var i = this.data.getInt16(this.offset + this.relativeOffset) / 16384;
  this.relativeOffset += 2;
  return i;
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
Parser.prototype.parseString = function (i) {
  var data = this.data;
  var t = this.offset + this.relativeOffset;
  var r = "";
  this.relativeOffset += i;
  for (var a = 0; a < i; a++) r += String.fromCharCode(data.getUint8(t + a));
  return r;
};
Parser.prototype.parseTag = function () {
  return this.parseString(4);
};
Parser.prototype.parseLongDateTime = function () {
  var i = getULong(this.data, this.offset + this.relativeOffset + 4);
  i -= 2082844800;
  this.relativeOffset += 8;
  return i;
};
Parser.prototype.parseVersion = function (i) {
  var uShort = getUShort(this.data, this.offset + this.relativeOffset);
  var uShort2 = getUShort(this.data, this.offset + this.relativeOffset + 2);
  this.relativeOffset += 4;
  if (i === void 0) {
    i = 4096;
  }
  return uShort + uShort2 / i / 10;
};
Parser.prototype.skip = function (i, e) {
  if (e === void 0) {
    e = 1;
  }
  this.relativeOffset += typeOffsets[i] * e;
};
Parser.prototype.parseULongList = function (i) {
  if (i === void 0) {
    i = this.parseULong();
  }
  for (var e = new Array(i), data = this.data, r = this.offset + this.relativeOffset, a = 0; a < i; a++) {
    e[a] = data.getUint32(r);
    r += 4;
  }
  this.relativeOffset += i * 4;
  return e;
};
Parser.prototype.parseOffset16List = Parser.prototype.parseUShortList = function (i) {
  if (i === void 0) {
    i = this.parseUShort();
  }
  for (var e = new Array(i), data = this.data, r = this.offset + this.relativeOffset, a = 0; a < i; a++) {
    e[a] = data.getUint16(r);
    r += 2;
  }
  this.relativeOffset += i * 2;
  return e;
};
Parser.prototype.parseShortList = function (i) {
  for (var e = new Array(i), data = this.data, r = this.offset + this.relativeOffset, a = 0; a < i; a++) {
    e[a] = data.getInt16(r);
    r += 2;
  }
  this.relativeOffset += i * 2;
  return e;
};
Parser.prototype.parseByteList = function (i) {
  for (var e = new Array(i), data = this.data, r = this.offset + this.relativeOffset, a = 0; a < i; a++)
    e[a] = data.getUint8(r++);
  this.relativeOffset += i;
  return e;
};
Parser.prototype.parseList = function (i, e) {
  if (!e) {
    e = i;
    i = this.parseUShort();
  }
  for (var t = new Array(i), r = 0; r < i; r++) t[r] = e.call(this);
  return t;
};
Parser.prototype.parseList32 = function (i, e) {
  if (!e) {
    e = i;
    i = this.parseULong();
  }
  for (var t = new Array(i), r = 0; r < i; r++) t[r] = e.call(this);
  return t;
};
Parser.prototype.parseRecordList = function (i, e) {
  if (!e) {
    e = i;
    i = this.parseUShort();
  }
  for (var t = new Array(i), r = Object.keys(e), a = 0; a < i; a++) {
    for (var s = {}, o = 0; o < r.length; o++) {
      var d = r[o];
      var c = e[d];
      s[d] = c.call(this);
    }
    t[a] = s;
  }
  return t;
};
Parser.prototype.parseRecordList32 = function (i, e) {
  if (!e) {
    e = i;
    i = this.parseULong();
  }
  for (var t = new Array(i), r = Object.keys(e), a = 0; a < i; a++) {
    for (var s = {}, o = 0; o < r.length; o++) {
      var d = r[o];
      var c = e[d];
      s[d] = c.call(this);
    }
    t[a] = s;
  }
  return t;
};
Parser.prototype.parseStruct = function (i) {
  if (typeof i == "function") return i.call(this);
  for (var e = Object.keys(i), t = {}, r = 0; r < e.length; r++) {
    var a = e[r];
    var s = i[a];
    t[a] = s.call(this);
  }
  return t;
};
Parser.prototype.parseValueRecord = function (i) {
  if (i === void 0) {
    i = this.parseUShort();
  }
  if (i !== 0) {
    var e = {};
    if (i & 1) {
      e.xPlacement = this.parseShort();
    }
    if (i & 2) {
      e.yPlacement = this.parseShort();
    }
    if (i & 4) {
      e.xAdvance = this.parseShort();
    }
    if (i & 8) {
      e.yAdvance = this.parseShort();
    }
    if (i & 16) {
      e.xPlaDevice = void 0;
      this.parseShort();
    }
    if (i & 32) {
      e.yPlaDevice = void 0;
      this.parseShort();
    }
    if (i & 64) {
      e.xAdvDevice = void 0;
      this.parseShort();
    }
    if (i & 128) {
      e.yAdvDevice = void 0;
      this.parseShort();
    }
    return e;
  }
};
Parser.prototype.parseValueRecordList = function () {
  for (var i = this.parseUShort(), e = this.parseUShort(), t = new Array(e), r = 0; r < e; r++)
    t[r] = this.parseValueRecord(i);
  return t;
};
Parser.prototype.parsePointer = function (i) {
  var e = this.parseOffset16();
  if (e > 0) return new Parser(this.data, this.offset + e).parseStruct(i);
};
Parser.prototype.parsePointer32 = function (i) {
  var e = this.parseOffset32();
  if (e > 0) return new Parser(this.data, this.offset + e).parseStruct(i);
};
Parser.prototype.parseListOfLists = function (i) {
  for (
    var e = this.parseOffset16List(),
      length = e.length,
      relativeOffset = this.relativeOffset,
      a = new Array(length),
      s = 0;
    s < length;
    s++
  ) {
    var o = e[s];
    if (o === 0) {
      a[s] = void 0;
      continue;
    }
    this.relativeOffset = o;
    if (i) {
      for (var d = this.parseOffset16List(), c = new Array(d.length), f = 0; f < d.length; f++) {
        this.relativeOffset = o + d[f];
        c[f] = i.call(this);
      }
      a[s] = c;
    } else a[s] = this.parseUShortList();
  }
  this.relativeOffset = relativeOffset;
  return a;
};
Parser.prototype.parseCoverage = function () {
  var i = this.offset + this.relativeOffset;
  var e = this.parseUShort();
  var t = this.parseUShort();
  if (e === 1) return { format: 1, glyphs: this.parseUShortList(t) };
  if (e === 2) {
    for (var r = new Array(t), a = 0; a < t; a++)
      r[a] = { start: this.parseUShort(), end: this.parseUShort(), index: this.parseUShort() };
    return { format: 2, ranges: r };
  }
  throw new Error("0x" + i.toString(16) + ": Coverage format must be 1 or 2.");
};
Parser.prototype.parseClassDef = function () {
  var i = this.offset + this.relativeOffset;
  var e = this.parseUShort();
  if (e === 1) return { format: 1, startGlyph: this.parseUShort(), classes: this.parseUShortList() };
  if (e === 2)
    return {
      format: 2,
      ranges: this.parseRecordList({ start: Parser.uShort, end: Parser.uShort, classId: Parser.uShort }),
    };
  throw new Error("0x" + i.toString(16) + ": ClassDef format must be 1 or 2.");
};
Parser.list = function (i, e) {
  return function () {
    return this.parseList(i, e);
  };
};
Parser.list32 = function (i, e) {
  return function () {
    return this.parseList32(i, e);
  };
};
Parser.recordList = function (i, e) {
  return function () {
    return this.parseRecordList(i, e);
  };
};
Parser.recordList32 = function (i, e) {
  return function () {
    return this.parseRecordList32(i, e);
  };
};
Parser.pointer = function (i) {
  return function () {
    return this.parsePointer(i);
  };
};
Parser.pointer32 = function (i) {
  return function () {
    return this.parsePointer32(i);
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
