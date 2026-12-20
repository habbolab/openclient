var topDictMeta = [
  { name: "version", op: 0, type: "SID" },
  { name: "notice", op: 1, type: "SID" },
  { name: "copyright", op: 1200, type: "SID" },
  { name: "fullName", op: 2, type: "SID" },
  { name: "familyName", op: 3, type: "SID" },
  { name: "weight", op: 4, type: "SID" },
  { name: "isFixedPitch", op: 1201, type: "number", value: 0 },
  { name: "italicAngle", op: 1202, type: "number", value: 0 },
  { name: "underlinePosition", op: 1203, type: "number", value: -100 },
  { name: "underlineThickness", op: 1204, type: "number", value: 50 },
  { name: "paintType", op: 1205, type: "number", value: 0 },
  { name: "charstringType", op: 1206, type: "number", value: 2 },
  {
    name: "fontMatrix",
    op: 1207,
    type: ["real", "real", "real", "real", "real", "real"],
    value: [0.001, 0, 0, 0.001, 0, 0],
  },
  { name: "uniqueId", op: 13, type: "number" },
  { name: "fontBBox", op: 5, type: ["number", "number", "number", "number"], value: [0, 0, 0, 0] },
  { name: "strokeWidth", op: 1208, type: "number", value: 0 },
  { name: "xuid", op: 14, type: [], value: null },
  { name: "charset", op: 15, type: "offset", value: 0 },
  { name: "encoding", op: 16, type: "offset", value: 0 },
  { name: "charStrings", op: 17, type: "offset", value: 0 },
  { name: "private", op: 18, type: ["number", "offset"], value: [0, 0] },
  { name: "ros", op: 1230, type: ["SID", "SID", "number"] },
  { name: "cidFontVersion", op: 1231, type: "number", value: 0 },
  { name: "cidFontRevision", op: 1232, type: "number", value: 0 },
  { name: "cidFontType", op: 1233, type: "number", value: 0 },
  { name: "cidCount", op: 1234, type: "number", value: 8720 },
  { name: "uidBase", op: 1235, type: "number" },
  { name: "fdArray", op: 1236, type: "offset" },
  { name: "fdSelect", op: 1237, type: "offset" },
  { name: "fontName", op: 1238, type: "SID" },
];
var privateDictMeta = [
  { name: "subrs", op: 19, type: "offset", value: 0 },
  { name: "defaultWidthX", op: 20, type: "number", value: 0 },
  { name: "nominalWidthX", op: 21, type: "number", value: 0 },
];
function parseCFFTopDict(data, strings) {
  var dict = parseCFFDict(data, 0, data.byteLength);
  return interpretDict(dict, topDictMeta, strings);
}
__name(parseCFFTopDict, "parseCFFTopDict");
function parseCFFPrivateDict(data, start, size, strings) {
  var dict = parseCFFDict(data, start, size);
  return interpretDict(dict, privateDictMeta, strings);
}
__name(parseCFFPrivateDict, "parseCFFPrivateDict");
function gatherCFFTopDicts(data, start, topDictIndex, strings) {
  for (var topDicts = [], index = 0; index < topDictIndex.length; index += 1) {
    var view = new DataView(new Uint8Array(topDictIndex[index]).buffer);
    var topDict = parseCFFTopDict(view, strings);
    topDict._subrs = [];
    topDict._subrsBias = 0;
    topDict._defaultWidthX = 0;
    topDict._nominalWidthX = 0;
    var privateSize = topDict.private[0];
    var privateOffset = topDict.private[1];
    if (privateSize !== 0 && privateOffset !== 0) {
      var privateDict = parseCFFPrivateDict(data, privateOffset + start, privateSize, strings);
      topDict._defaultWidthX = privateDict.defaultWidthX;
      topDict._nominalWidthX = privateDict.nominalWidthX;
      if (privateDict.subrs !== 0) {
        var subrsOffset = privateOffset + privateDict.subrs;
        var subrIndex = parseCFFIndex(data, subrsOffset + start);
        topDict._subrs = subrIndex.objects;
        topDict._subrsBias = calcCFFSubroutineBias(topDict._subrs);
      }
      topDict._privateDict = privateDict;
    }
    topDicts.push(topDict);
  }
  return topDicts;
}
__name(gatherCFFTopDicts, "gatherCFFTopDicts");
function parseCFFCharset(data, start, nGlyphs, strings) {
  var sid;
  var nLeft;
  var parser = new opentypeParse.Parser(data, start);
  nGlyphs -= 1;
  var charset = [".notdef"];
  var format = parser.parseCard8();
  if (format === 0)
    for (var glyphIndex = 0; glyphIndex < nGlyphs; glyphIndex += 1) {
      sid = parser.parseSID();
      charset.push(getCFFString(strings, sid));
    }
  else if (format === 1)
    for (; charset.length <= nGlyphs;) {
      sid = parser.parseSID();
      nLeft = parser.parseCard8();
      for (var leftIndex = 0; leftIndex <= nLeft; leftIndex += 1) {
        charset.push(getCFFString(strings, sid));
        sid += 1;
      }
    }
  else if (format === 2)
    for (; charset.length <= nGlyphs;) {
      sid = parser.parseSID();
      nLeft = parser.parseCard16();
      for (var rangeIndex = 0; rangeIndex <= nLeft; rangeIndex += 1) {
        charset.push(getCFFString(strings, sid));
        sid += 1;
      }
    }
  else throw new Error("Unknown charset format " + format);
  return charset;
}
__name(parseCFFCharset, "parseCFFCharset");
function parseCFFEncoding(data, start, charset) {
  var code;
  var encoding = {};
  var parser = new opentypeParse.Parser(data, start);
  var format = parser.parseCard8();
  if (format === 0)
    for (var count = parser.parseCard8(), index = 0; index < count; index += 1) {
      code = parser.parseCard8();
      encoding[code] = index;
    }
  else if (format === 1) {
    var rangeCount = parser.parseCard8();
    code = 1;
    for (var rangeIndex = 0; rangeIndex < rangeCount; rangeIndex += 1)
      for (
        var first = parser.parseCard8(), nLeft = parser.parseCard8(), rangeCode = first;
        rangeCode <= first + nLeft;
        rangeCode += 1
      ) {
        encoding[rangeCode] = code;
        code += 1;
      }
  } else throw new Error("Unknown encoding format " + format);
  return new CffEncoding(encoding, charset);
}
__name(parseCFFEncoding, "parseCFFEncoding");
function parseCFFCharstring(font, glyph, charstring) {
  var c1x;
  var c1y;
  var c2x;
  var c2y;
  var path = new Path();
  var stack = [];
  var nStems = 0;
  var haveWidth = false;
  var contourOpen = false;
  var x = 0;
  var y = 0;
  var subrs;
  var subrsBias;
  var defaultWidthX;
  var nominalWidthX;
  if (font.isCIDFont) {
    var fdIndex = font.tables.cff.topDict._fdSelect[glyph.index];
    var fdDict = font.tables.cff.topDict._fdArray[fdIndex];
    subrs = fdDict._subrs;
    subrsBias = fdDict._subrsBias;
    defaultWidthX = fdDict._defaultWidthX;
    nominalWidthX = fdDict._nominalWidthX;
  } else {
    subrs = font.tables.cff.topDict._subrs;
    subrsBias = font.tables.cff.topDict._subrsBias;
    defaultWidthX = font.tables.cff.topDict._defaultWidthX;
    nominalWidthX = font.tables.cff.topDict._nominalWidthX;
  }
  var width = defaultWidthX;
  function newContour(startX, startY) {
    if (contourOpen) {
      path.closePath();
    }
    path.moveTo(startX, startY);
    contourOpen = true;
  }
  __name(newContour, "newContour");
  function parseStems() {
    var hasWidthArg;
    hasWidthArg = stack.length % 2 !== 0;
    if (hasWidthArg && !haveWidth) {
      width = stack.shift() + nominalWidthX;
    }
    nStems += stack.length >> 1;
    stack.length = 0;
    haveWidth = true;
  }
  __name(parseStems, "parseStems");
  function parse(code) {
    for (var byte1, byte2, byte3, byte4, subrIndex, subr, c3x, c3y, c4x, c4y, c5x, c5y, pos = 0; pos < code.length;) {
      var op = code[pos];
      switch (((pos += 1), op)) {
        case 1:
          parseStems();
          break;
        case 3:
          parseStems();
          break;
        case 4:
          if (stack.length > 1 && !haveWidth) {
            width = stack.shift() + nominalWidthX;
            haveWidth = true;
          }
          y += stack.pop();
          newContour(x, y);
          break;
        case 5:
          for (; stack.length > 0;) {
            x += stack.shift();
            y += stack.shift();
            path.lineTo(x, y);
          }
          break;
        case 6:
          for (; stack.length > 0 && ((x += stack.shift()), path.lineTo(x, y), stack.length !== 0);) {
            y += stack.shift();
            path.lineTo(x, y);
          }
          break;
        case 7:
          for (; stack.length > 0 && ((y += stack.shift()), path.lineTo(x, y), stack.length !== 0);) {
            x += stack.shift();
            path.lineTo(x, y);
          }
          break;
        case 8:
          for (; stack.length > 0;) {
            c1x = x + stack.shift();
            c1y = y + stack.shift();
            c2x = c1x + stack.shift();
            c2y = c1y + stack.shift();
            x = c2x + stack.shift();
            y = c2y + stack.shift();
            path.curveTo(c1x, c1y, c2x, c2y, x, y);
          }
          break;
        case 10:
          subrIndex = stack.pop() + subrsBias;
          subr = subrs[subrIndex];
          if (subr) {
            parse(subr);
          }
          break;
        case 11:
          return;
        case 12:
          switch (((op = code[pos]), (pos += 1), op)) {
            case 35:
              c1x = x + stack.shift();
              c1y = y + stack.shift();
              c2x = c1x + stack.shift();
              c2y = c1y + stack.shift();
              c3x = c2x + stack.shift();
              c3y = c2y + stack.shift();
              c4x = c3x + stack.shift();
              c4y = c3y + stack.shift();
              c5x = c4x + stack.shift();
              c5y = c4y + stack.shift();
              x = c5x + stack.shift();
              y = c5y + stack.shift();
              stack.shift();
              path.curveTo(c1x, c1y, c2x, c2y, c3x, c3y);
              path.curveTo(c4x, c4y, c5x, c5y, x, y);
              break;
            case 34:
              c1x = x + stack.shift();
              c1y = y;
              c2x = c1x + stack.shift();
              c2y = c1y + stack.shift();
              c3x = c2x + stack.shift();
              c3y = c2y;
              c4x = c3x + stack.shift();
              c4y = c2y;
              c5x = c4x + stack.shift();
              c5y = y;
              x = c5x + stack.shift();
              path.curveTo(c1x, c1y, c2x, c2y, c3x, c3y);
              path.curveTo(c4x, c4y, c5x, c5y, x, y);
              break;
            case 36:
              c1x = x + stack.shift();
              c1y = y + stack.shift();
              c2x = c1x + stack.shift();
              c2y = c1y + stack.shift();
              c3x = c2x + stack.shift();
              c3y = c2y;
              c4x = c3x + stack.shift();
              c4y = c2y;
              c5x = c4x + stack.shift();
              c5y = c4y + stack.shift();
              x = c5x + stack.shift();
              path.curveTo(c1x, c1y, c2x, c2y, c3x, c3y);
              path.curveTo(c4x, c4y, c5x, c5y, x, y);
              break;
            case 37:
              c1x = x + stack.shift();
              c1y = y + stack.shift();
              c2x = c1x + stack.shift();
              c2y = c1y + stack.shift();
              c3x = c2x + stack.shift();
              c3y = c2y + stack.shift();
              c4x = c3x + stack.shift();
              c4y = c3y + stack.shift();
              c5x = c4x + stack.shift();
              c5y = c4y + stack.shift();
              if (Math.abs(c5x - x) > Math.abs(c5y - y)) {
                x = c5x + stack.shift();
              } else {
                y = c5y + stack.shift();
              }
              path.curveTo(c1x, c1y, c2x, c2y, c3x, c3y);
              path.curveTo(c4x, c4y, c5x, c5y, x, y);
              break;
            default:
              stack.length = 0;
          }
          break;
        case 14:
          if (stack.length > 0 && !haveWidth) {
            width = stack.shift() + nominalWidthX;
            haveWidth = true;
          }
          if (contourOpen) {
            path.closePath();
            contourOpen = false;
          }
          break;
        case 18:
          parseStems();
          break;
        case 19:
        case 20:
          parseStems();
          pos += (nStems + 7) >> 3;
          break;
        case 21:
          if (stack.length > 2 && !haveWidth) {
            width = stack.shift() + nominalWidthX;
            haveWidth = true;
          }
          y += stack.pop();
          x += stack.pop();
          newContour(x, y);
          break;
        case 22:
          if (stack.length > 1 && !haveWidth) {
            width = stack.shift() + nominalWidthX;
            haveWidth = true;
          }
          x += stack.pop();
          newContour(x, y);
          break;
        case 23:
          parseStems();
          break;
        case 24:
          for (; stack.length > 2;) {
            c1x = x + stack.shift();
            c1y = y + stack.shift();
            c2x = c1x + stack.shift();
            c2y = c1y + stack.shift();
            x = c2x + stack.shift();
            y = c2y + stack.shift();
            path.curveTo(c1x, c1y, c2x, c2y, x, y);
          }
          x += stack.shift();
          y += stack.shift();
          path.lineTo(x, y);
          break;
        case 25:
          for (; stack.length > 6;) {
            x += stack.shift();
            y += stack.shift();
            path.lineTo(x, y);
          }
          c1x = x + stack.shift();
          c1y = y + stack.shift();
          c2x = c1x + stack.shift();
          c2y = c1y + stack.shift();
          x = c2x + stack.shift();
          y = c2y + stack.shift();
          path.curveTo(c1x, c1y, c2x, c2y, x, y);
          break;
        case 26:
          for (stack.length % 2 && (x += stack.shift()); stack.length > 0;) {
            c1x = x;
            c1y = y + stack.shift();
            c2x = c1x + stack.shift();
            c2y = c1y + stack.shift();
            x = c2x;
            y = c2y + stack.shift();
            path.curveTo(c1x, c1y, c2x, c2y, x, y);
          }
          break;
        case 27:
          for (stack.length % 2 && (y += stack.shift()); stack.length > 0;) {
            c1x = x + stack.shift();
            c1y = y;
            c2x = c1x + stack.shift();
            c2y = c1y + stack.shift();
            x = c2x + stack.shift();
            y = c2y;
            path.curveTo(c1x, c1y, c2x, c2y, x, y);
          }
          break;
        case 28:
          byte1 = code[pos];
          byte2 = code[pos + 1];
          stack.push(((byte1 << 24) | (byte2 << 16)) >> 16);
          pos += 2;
          break;
        case 29:
          subrIndex = stack.pop() + font.gsubrsBias;
          subr = font.gsubrs[subrIndex];
          if (subr) {
            parse(subr);
          }
          break;
        case 30:
          for (
            ;
            stack.length > 0 &&
            ((c1x = x),
            (c1y = y + stack.shift()),
            (c2x = c1x + stack.shift()),
            (c2y = c1y + stack.shift()),
            (x = c2x + stack.shift()),
            (y = c2y + (stack.length === 1 ? stack.shift() : 0)),
            path.curveTo(c1x, c1y, c2x, c2y, x, y),
            stack.length !== 0);
          ) {
            c1x = x + stack.shift();
            c1y = y;
            c2x = c1x + stack.shift();
            c2y = c1y + stack.shift();
            y = c2y + stack.shift();
            x = c2x + (stack.length === 1 ? stack.shift() : 0);
            path.curveTo(c1x, c1y, c2x, c2y, x, y);
          }
          break;
        case 31:
          for (
            ;
            stack.length > 0 &&
            ((c1x = x + stack.shift()),
            (c1y = y),
            (c2x = c1x + stack.shift()),
            (c2y = c1y + stack.shift()),
            (y = c2y + stack.shift()),
            (x = c2x + (stack.length === 1 ? stack.shift() : 0)),
            path.curveTo(c1x, c1y, c2x, c2y, x, y),
            stack.length !== 0);
          ) {
            c1x = x;
            c1y = y + stack.shift();
            c2x = c1x + stack.shift();
            c2y = c1y + stack.shift();
            x = c2x + stack.shift();
            y = c2y + (stack.length === 1 ? stack.shift() : 0);
            path.curveTo(c1x, c1y, c2x, c2y, x, y);
          }
          break;
        default:
          if (!(op < 32)) {
            if (op < 247) {
              stack.push(op - 139);
            } else {
              if (op < 251) {
                byte1 = code[pos];
                pos += 1;
                stack.push((op - 247) * 256 + byte1 + 108);
              } else {
                if (op < 255) {
                  byte1 = code[pos];
                  pos += 1;
                  stack.push(-(op - 251) * 256 - byte1 - 108);
                } else {
                  byte1 = code[pos];
                  byte2 = code[pos + 1];
                  byte3 = code[pos + 2];
                  byte4 = code[pos + 3];
                  pos += 4;
                  stack.push(((byte1 << 24) | (byte2 << 16) | (byte3 << 8) | byte4) / 65536);
                }
              }
            }
          }
      }
    }
  }
  __name(parse, "parse");
  parse(charstring);
  glyph.advanceWidth = width;
  return path;
}
__name(parseCFFCharstring, "parseCFFCharstring");
function parseCFFFDSelect(data, start, nGlyphs, fdCount) {
  var fdSelect = [];
  var fdIndex;
  var parser = new opentypeParse.Parser(data, start);
  var format = parser.parseCard8();
  if (format === 0)
    for (var glyphIndex = 0; glyphIndex < nGlyphs; glyphIndex++) {
      fdIndex = parser.parseCard8();
      if (fdIndex >= fdCount)
        throw new Error(
          "CFF table CID Font FDSelect has bad FD index value " + fdIndex + " (FD count " + fdCount + ")",
        );
      fdSelect.push(fdIndex);
    }
  else if (format === 3) {
    var rangeCount = parser.parseCard16();
    var firstGlyph = parser.parseCard16();
    if (firstGlyph !== 0)
      throw new Error("CFF Table CID Font FDSelect format 3 range has bad initial GID " + firstGlyph);
    for (var nextGlyph, rangeIndex = 0; rangeIndex < rangeCount; rangeIndex++) {
      fdIndex = parser.parseCard8();
      nextGlyph = parser.parseCard16();
      if (fdIndex >= fdCount)
        throw new Error(
          "CFF table CID Font FDSelect has bad FD index value " + fdIndex + " (FD count " + fdCount + ")",
        );
      if (nextGlyph > nGlyphs) throw new Error("CFF Table CID Font FDSelect format 3 range has bad GID " + nextGlyph);
      for (; firstGlyph < nextGlyph; firstGlyph++) fdSelect.push(fdIndex);
      firstGlyph = nextGlyph;
    }
    if (nextGlyph !== nGlyphs)
      throw new Error("CFF Table CID Font FDSelect format 3 range has bad final GID " + nextGlyph);
  } else throw new Error("CFF Table CID Font FDSelect table has unsupported format " + format);
  return fdSelect;
}
__name(parseCFFFDSelect, "parseCFFFDSelect");
function parseCFFTable(data, start, font, options) {
  font.tables.cff = {};
  var header = parseCFFHeader(data, start);
  var nameIndex = parseCFFIndex(data, header.endOffset, opentypeParse.bytesToString);
  var topDictIndex = parseCFFIndex(data, nameIndex.endOffset);
  var stringIndex = parseCFFIndex(data, topDictIndex.endOffset, opentypeParse.bytesToString);
  var globalSubrIndex = parseCFFIndex(data, stringIndex.endOffset);
  font.gsubrs = globalSubrIndex.objects;
  font.gsubrsBias = calcCFFSubroutineBias(font.gsubrs);
  var topDicts = gatherCFFTopDicts(data, start, topDictIndex.objects, stringIndex.objects);
  if (topDicts.length !== 1)
    throw new Error("CFF table has too many fonts in 'FontSet' - count of fonts NameIndex.length = " + topDicts.length);
  var topDict = topDicts[0];
  font.tables.cff.topDict = topDict;
  if (topDict._privateDict) {
    font.defaultWidthX = topDict._privateDict.defaultWidthX;
    font.nominalWidthX = topDict._privateDict.nominalWidthX;
  }
  if (topDict.ros[0] !== void 0 && topDict.ros[1] !== void 0) {
    font.isCIDFont = true;
  }
  if (font.isCIDFont) {
    var fdArrayOffset = topDict.fdArray;
    var fdSelectOffset = topDict.fdSelect;
    if (fdArrayOffset === 0 || fdSelectOffset === 0)
      throw new Error("Font is marked as a CID font, but FDArray and/or FDSelect information is missing");
    fdArrayOffset += start;
    var fdArrayIndex = parseCFFIndex(data, fdArrayOffset);
    var fdArray = gatherCFFTopDicts(data, start, fdArrayIndex.objects, stringIndex.objects);
    topDict._fdArray = fdArray;
    fdSelectOffset += start;
    topDict._fdSelect = parseCFFFDSelect(data, fdSelectOffset, font.numGlyphs, fdArray.length);
  }
  var privateOffset = start + topDict.private[1];
  var privateDict = parseCFFPrivateDict(data, privateOffset, topDict.private[0], stringIndex.objects);
  font.defaultWidthX = privateDict.defaultWidthX;
  font.nominalWidthX = privateDict.nominalWidthX;
  if (privateDict.subrs !== 0) {
    var subrsOffset = privateOffset + privateDict.subrs;
    var subrIndex = parseCFFIndex(data, subrsOffset);
    font.subrs = subrIndex.objects;
    font.subrsBias = calcCFFSubroutineBias(font.subrs);
  } else {
    font.subrs = [];
    font.subrsBias = 0;
  }
  var charStringsIndex;
  if (options.lowMemory) {
    charStringsIndex = parseCFFIndexLowMemory(data, start + topDict.charStrings);
    font.nGlyphs = charStringsIndex.offsets.length;
  } else {
    charStringsIndex = parseCFFIndex(data, start + topDict.charStrings);
    font.nGlyphs = charStringsIndex.objects.length;
  }
  var charset = parseCFFCharset(data, start + topDict.charset, font.nGlyphs, stringIndex.objects);
  if (topDict.encoding === 0) {
    font.cffEncoding = new CffEncoding(cffStandardEncoding, charset);
  } else {
    if (topDict.encoding === 1) {
      font.cffEncoding = new CffEncoding(cffExpertEncoding, charset);
    } else {
      font.cffEncoding = parseCFFEncoding(data, start + topDict.encoding, charset);
    }
  }
  font.encoding = font.encoding || font.cffEncoding;
  font.glyphs = new glyphset.GlyphSet(font);
  if (options.lowMemory)
    font._push = function (index) {
      var cffIndexObject = getCffIndexObject(index, charStringsIndex.offsets, data, start + topDict.charStrings);
      font.glyphs.push(index, glyphset.cffGlyphLoader(font, index, parseCFFCharstring, cffIndexObject));
    };
  else
    for (var glyphIndex = 0; glyphIndex < font.nGlyphs; glyphIndex += 1) {
      var charString = charStringsIndex.objects[glyphIndex];
      font.glyphs.push(glyphIndex, glyphset.cffGlyphLoader(font, glyphIndex, parseCFFCharstring, charString));
    }
}
__name(parseCFFTable, "parseCFFTable");
function encodeString(string, strings) {
  var sid;
  var index = cffStandardStrings.indexOf(string);
  if (index >= 0) {
    sid = index;
  }
  index = strings.indexOf(string);
  if (index >= 0) {
    sid = index + cffStandardStrings.length;
  } else {
    sid = cffStandardStrings.length + strings.length;
    strings.push(string);
  }
  return sid;
}
__name(encodeString, "encodeString");
function makeHeader() {
  return new table.Record("Header", [
    { name: "major", type: "Card8", value: 1 },
    { name: "minor", type: "Card8", value: 0 },
    { name: "hdrSize", type: "Card8", value: 4 },
    { name: "major", type: "Card8", value: 1 },
  ]);
}
__name(makeHeader, "makeHeader");
function makeNameIndex(names) {
  var record = new table.Record("Name INDEX", [{ name: "names", type: "INDEX", value: [] }]);
  record.names = [];
  for (var index = 0; index < names.length; index += 1)
    record.names.push({ name: "name_" + index, type: "NAME", value: names[index] });
  return record;
}
__name(makeNameIndex, "makeNameIndex");
function makeDict(meta, dict, strings) {
  for (var result = {}, index = 0; index < meta.length; index += 1) {
    var entry = meta[index];
    var value = dict[entry.name];
    if (value !== void 0 && !deepArrayEquals(value, entry.value)) {
      if (entry.type === "SID") {
        value = encodeString(value, strings);
      }
      result[entry.op] = { name: entry.name, type: entry.type, value };
    }
  }
  return result;
}
__name(makeDict, "makeDict");
function makeTopDict(dict, strings) {
  var record = new table.Record("Top DICT", [{ name: "dict", type: "DICT", value: {} }]);
  record.dict = makeDict(topDictMeta, dict, strings);
  return record;
}
__name(makeTopDict, "makeTopDict");
function makeTopDictIndex(value) {
  var record = new table.Record("Top DICT INDEX", [{ name: "topDicts", type: "INDEX", value: [] }]);
  record.topDicts = [{ name: "topDict_0", type: "TABLE", value }];
  return record;
}
__name(makeTopDictIndex, "makeTopDictIndex");
function makeStringIndex(strings) {
  var record = new table.Record("String INDEX", [{ name: "strings", type: "INDEX", value: [] }]);
  record.strings = [];
  for (var index = 0; index < strings.length; index += 1)
    record.strings.push({ name: "string_" + index, type: "STRING", value: strings[index] });
  return record;
}
__name(makeStringIndex, "makeStringIndex");
function makeGlobalSubrIndex() {
  return new table.Record("Global Subr INDEX", [{ name: "subrs", type: "INDEX", value: [] }]);
}
__name(makeGlobalSubrIndex, "makeGlobalSubrIndex");
function makeCharsets(glyphNames, strings) {
  for (
    var record = new table.Record("Charsets", [{ name: "format", type: "Card8", value: 0 }]), index = 0;
    index < glyphNames.length;
    index += 1
  ) {
    var glyphName = glyphNames[index];
    var sid = encodeString(glyphName, strings);
    record.fields.push({ name: "glyph_" + index, type: "SID", value: sid });
  }
  return record;
}
__name(makeCharsets, "makeCharsets");
function glyphToOps(glyph) {
  var ops = [];
  var path = glyph.path;
  ops.push({ name: "width", type: "NUMBER", value: glyph.advanceWidth });
  for (var x = 0, y = 0, index = 0; index < path.commands.length; index += 1) {
    var dx = void 0;
    var dy = void 0;
    var command = path.commands[index];
    if (command.type === "Q") {
      var oneThird = 0.3333333333333333;
      var twoThirds = 2 / 3;
      command = {
        type: "C",
        x: command.x,
        y: command.y,
        x1: Math.round(oneThird * x + twoThirds * command.x1),
        y1: Math.round(oneThird * y + twoThirds * command.y1),
        x2: Math.round(oneThird * command.x + twoThirds * command.x1),
        y2: Math.round(oneThird * command.y + twoThirds * command.y1),
      };
    }
    if (command.type === "M") {
      dx = Math.round(command.x - x);
      dy = Math.round(command.y - y);
      ops.push({ name: "dx", type: "NUMBER", value: dx });
      ops.push({ name: "dy", type: "NUMBER", value: dy });
      ops.push({ name: "rmoveto", type: "OP", value: 21 });
      x = Math.round(command.x);
      y = Math.round(command.y);
    } else if (command.type === "L") {
      dx = Math.round(command.x - x);
      dy = Math.round(command.y - y);
      ops.push({ name: "dx", type: "NUMBER", value: dx });
      ops.push({ name: "dy", type: "NUMBER", value: dy });
      ops.push({ name: "rlineto", type: "OP", value: 5 });
      x = Math.round(command.x);
      y = Math.round(command.y);
    } else if (command.type === "C") {
      var dx1 = Math.round(command.x1 - x);
      var dy1 = Math.round(command.y1 - y);
      var dx2 = Math.round(command.x2 - command.x1);
      var dy2 = Math.round(command.y2 - command.y1);
      dx = Math.round(command.x - command.x2);
      dy = Math.round(command.y - command.y2);
      ops.push({ name: "dx1", type: "NUMBER", value: dx1 });
      ops.push({ name: "dy1", type: "NUMBER", value: dy1 });
      ops.push({ name: "dx2", type: "NUMBER", value: dx2 });
      ops.push({ name: "dy2", type: "NUMBER", value: dy2 });
      ops.push({ name: "dx", type: "NUMBER", value: dx });
      ops.push({ name: "dy", type: "NUMBER", value: dy });
      ops.push({ name: "rrcurveto", type: "OP", value: 8 });
      x = Math.round(command.x);
      y = Math.round(command.y);
    }
  }
  ops.push({ name: "endchar", type: "OP", value: 14 });
  return ops;
}
__name(glyphToOps, "glyphToOps");
function makeCharStringsIndex(glyphs) {
  for (
    var record = new table.Record("CharStrings INDEX", [{ name: "charStrings", type: "INDEX", value: [] }]), index = 0;
    index < glyphs.length;
    index += 1
  ) {
    var glyph = glyphs.get(index);
    var ops = glyphToOps(glyph);
    record.charStrings.push({ name: glyph.name, type: "CHARSTRING", value: ops });
  }
  return record;
}
__name(makeCharStringsIndex, "makeCharStringsIndex");
function makePrivateDict(dict, strings) {
  var record = new table.Record("Private DICT", [{ name: "dict", type: "DICT", value: {} }]);
  record.dict = makeDict(privateDictMeta, dict, strings);
  return record;
}
__name(makePrivateDict, "makePrivateDict");
function makeCFFTable(glyphs, font) {
  for (
    var cffTable = new table.Table("CFF ", [
        { name: "header", type: "RECORD" },
        { name: "nameIndex", type: "RECORD" },
        { name: "topDictIndex", type: "RECORD" },
        { name: "stringIndex", type: "RECORD" },
        { name: "globalSubrIndex", type: "RECORD" },
        { name: "charsets", type: "RECORD" },
        { name: "charStringsIndex", type: "RECORD" },
        { name: "privateDict", type: "RECORD" },
      ]),
      scale = 1 / font.unitsPerEm,
      topDictData = {
        version: font.version,
        fullName: font.fullName,
        familyName: font.familyName,
        weight: font.weightName,
        fontBBox: font.fontBBox || [0, 0, 0, 0],
        fontMatrix: [scale, 0, 0, scale, 0, 0],
        charset: 999,
        encoding: 0,
        charStrings: 999,
        private: [0, 999],
      },
      privateDictData = {},
      glyphNames = [],
      glyph,
      index = 1;
    index < glyphs.length;
    index += 1
  ) {
    glyph = glyphs.get(index);
    glyphNames.push(glyph.name);
  }
  var strings = [];
  cffTable.header = makeHeader();
  cffTable.nameIndex = makeNameIndex([font.postScriptName]);
  var topDict = makeTopDict(topDictData, strings);
  cffTable.topDictIndex = makeTopDictIndex(topDict);
  cffTable.globalSubrIndex = makeGlobalSubrIndex();
  cffTable.charsets = makeCharsets(glyphNames, strings);
  cffTable.charStringsIndex = makeCharStringsIndex(glyphs);
  cffTable.privateDict = makePrivateDict(privateDictData, strings);
  cffTable.stringIndex = makeStringIndex(strings);
  var charsetOffset =
    cffTable.header.sizeOf() +
    cffTable.nameIndex.sizeOf() +
    cffTable.topDictIndex.sizeOf() +
    cffTable.stringIndex.sizeOf() +
    cffTable.globalSubrIndex.sizeOf();
  topDictData.charset = charsetOffset;
  topDictData.encoding = 0;
  topDictData.charStrings = topDictData.charset + cffTable.charsets.sizeOf();
  topDictData.private[1] = topDictData.charStrings + cffTable.charStringsIndex.sizeOf();
  topDict = makeTopDict(topDictData, strings);
  cffTable.topDictIndex = makeTopDictIndex(topDict);
  return cffTable;
}
__name(makeCFFTable, "makeCFFTable");
