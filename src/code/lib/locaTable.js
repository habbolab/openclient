var locaTable = { parse: parseLocaTable };
function loadFromFile(path, callback) {
  var fs = requireFs();
  fs.readFile(path, function (error, buffer) {
    if (error) return callback(error.message);
    callback(null, nodeBufferToArrayBuffer(buffer));
  });
}
__name(loadFromFile, "loadFromFile");
function loadFromUrl(url, callback) {
  var xmlHttpRequest = new XMLHttpRequest();
  xmlHttpRequest.open("get", url, true);
  xmlHttpRequest.responseType = "arraybuffer";
  xmlHttpRequest.onload = function () {
    return xmlHttpRequest.response
      ? callback(null, xmlHttpRequest.response)
      : callback("Font could not be loaded: " + xmlHttpRequest.statusText);
  };
  xmlHttpRequest.onerror = function () {
    callback("Font could not be loaded");
  };
  xmlHttpRequest.send();
}
__name(loadFromUrl, "loadFromUrl");
function parseOpenTypeTableEntries(dataView, numTables) {
  for (var entries = [], entryOffset = 12, tableIndex = 0; tableIndex < numTables; tableIndex += 1) {
    var tag = opentypeParse.getTag(dataView, entryOffset);
    var checksum = opentypeParse.getULong(dataView, entryOffset + 4);
    var tableOffset = opentypeParse.getULong(dataView, entryOffset + 8);
    var length = opentypeParse.getULong(dataView, entryOffset + 12);
    entries.push({ tag, checksum, offset: tableOffset, length, compression: false });
    entryOffset += 16;
  }
  return entries;
}
__name(parseOpenTypeTableEntries, "parseOpenTypeTableEntries");
function parseWOFFTableEntries(dataView, numTables) {
  for (var entries = [], entryOffset = 44, tableIndex = 0; tableIndex < numTables; tableIndex += 1) {
    var tag = opentypeParse.getTag(dataView, entryOffset);
    var tableOffset = opentypeParse.getULong(dataView, entryOffset + 4);
    var compressedLength = opentypeParse.getULong(dataView, entryOffset + 8);
    var length = opentypeParse.getULong(dataView, entryOffset + 12);
    var compression = void 0;
    if (compressedLength < length) {
      compression = "WOFF";
    } else {
      compression = false;
    }
    entries.push({ tag, offset: tableOffset, compression, compressedLength, length });
    entryOffset += 20;
  }
  return entries;
}
__name(parseWOFFTableEntries, "parseWOFFTableEntries");
function uncompressTable(data, tableEntry) {
  if (tableEntry.compression === "WOFF") {
    var uint8Array = new Uint8Array(data.buffer, tableEntry.offset + 2, tableEntry.compressedLength - 2);
    var uint8Array2 = new Uint8Array(tableEntry.length);
    tinyInflate(uint8Array, uint8Array2);
    if (uint8Array2.byteLength !== tableEntry.length)
      throw new Error("Decompression error: " + tableEntry.tag + " decompressed length doesn't match recorded length");
    var dataView = new DataView(uint8Array2.buffer, 0);
    return { data: dataView, offset: 0 };
  } else return { data, offset: tableEntry.offset };
}
__name(uncompressTable, "uncompressTable");
function parseBuffer(buffer, options) {
  options = options ?? {};
  var indexToLocFormat;
  var ltag;
  var font = new Font({ empty: true });
  var dataView = new DataView(buffer, 0);
  var numTables;
  var tableEntries = [];
  var tag = opentypeParse.getTag(dataView, 0);
  if (tag === "\0\0\0" || tag === "true" || tag === "typ1") {
    font.outlinesFormat = "truetype";
    numTables = opentypeParse.getUShort(dataView, 4);
    tableEntries = parseOpenTypeTableEntries(dataView, numTables);
  } else if (tag === "OTTO") {
    font.outlinesFormat = "cff";
    numTables = opentypeParse.getUShort(dataView, 4);
    tableEntries = parseOpenTypeTableEntries(dataView, numTables);
  } else if (tag === "wOFF") {
    var flavor = opentypeParse.getTag(dataView, 4);
    if (flavor === "\0\0\0") font.outlinesFormat = "truetype";
    else if (flavor === "OTTO") font.outlinesFormat = "cff";
    else throw new Error("Unsupported OpenType flavor " + tag);
    numTables = opentypeParse.getUShort(dataView, 12);
    tableEntries = parseWOFFTableEntries(dataView, numTables);
  } else throw new Error("Unsupported OpenType signature " + tag);
  for (
    var cffEntry,
      fvarEntry,
      glyfEntry,
      gdefEntry,
      gposEntry,
      gsubEntry,
      hmtxEntry,
      kernEntry,
      locaEntry,
      nameEntry,
      metaEntry,
      parser,
      tableIndex = 0;
    tableIndex < numTables;
    tableIndex += 1
  ) {
    var tableEntry = tableEntries[tableIndex];
    var uncompressed = void 0;
    switch (tableEntry.tag) {
      case "cmap":
        uncompressed = uncompressTable(dataView, tableEntry);
        font.tables.cmap = cmap.parse(uncompressed.data, uncompressed.offset);
        font.encoding = new CmapEncoding(font.tables.cmap);
        break;
      case "cvt ":
        uncompressed = uncompressTable(dataView, tableEntry);
        parser = new opentypeParse.Parser(uncompressed.data, uncompressed.offset);
        font.tables.cvt = parser.parseShortList(tableEntry.length / 2);
        break;
      case "fvar":
        fvarEntry = tableEntry;
        break;
      case "fpgm":
        uncompressed = uncompressTable(dataView, tableEntry);
        parser = new opentypeParse.Parser(uncompressed.data, uncompressed.offset);
        font.tables.fpgm = parser.parseByteList(tableEntry.length);
        break;
      case "head":
        uncompressed = uncompressTable(dataView, tableEntry);
        font.tables.head = headTableCodec.parse(uncompressed.data, uncompressed.offset);
        font.unitsPerEm = font.tables.head.unitsPerEm;
        indexToLocFormat = font.tables.head.indexToLocFormat;
        break;
      case "hhea":
        uncompressed = uncompressTable(dataView, tableEntry);
        font.tables.hhea = hheaTable.parse(uncompressed.data, uncompressed.offset);
        font.ascender = font.tables.hhea.ascender;
        font.descender = font.tables.hhea.descender;
        font.numberOfHMetrics = font.tables.hhea.numberOfHMetrics;
        break;
      case "hmtx":
        hmtxEntry = tableEntry;
        break;
      case "ltag":
        uncompressed = uncompressTable(dataView, tableEntry);
        ltag = ltagTable.parse(uncompressed.data, uncompressed.offset);
        break;
      case "maxp":
        uncompressed = uncompressTable(dataView, tableEntry);
        font.tables.maxp = maxp.parse(uncompressed.data, uncompressed.offset);
        font.numGlyphs = font.tables.maxp.numGlyphs;
        break;
      case "name":
        nameEntry = tableEntry;
        break;
      case "OS/2":
        uncompressed = uncompressTable(dataView, tableEntry);
        font.tables.os2 = os2Table.parse(uncompressed.data, uncompressed.offset);
        break;
      case "post":
        uncompressed = uncompressTable(dataView, tableEntry);
        font.tables.post = postTable.parse(uncompressed.data, uncompressed.offset);
        font.glyphNames = new GlyphNames(font.tables.post);
        break;
      case "prep":
        uncompressed = uncompressTable(dataView, tableEntry);
        parser = new opentypeParse.Parser(uncompressed.data, uncompressed.offset);
        font.tables.prep = parser.parseByteList(tableEntry.length);
        break;
      case "glyf":
        glyfEntry = tableEntry;
        break;
      case "loca":
        locaEntry = tableEntry;
        break;
      case "CFF ":
        cffEntry = tableEntry;
        break;
      case "kern":
        kernEntry = tableEntry;
        break;
      case "GDEF":
        gdefEntry = tableEntry;
        break;
      case "GPOS":
        gposEntry = tableEntry;
        break;
      case "GSUB":
        gsubEntry = tableEntry;
        break;
      case "meta":
        metaEntry = tableEntry;
        break;
    }
  }
  var nameData = uncompressTable(dataView, nameEntry);
  font.tables.name = nameTable.parse(nameData.data, nameData.offset, ltag);
  font.names = font.tables.name;
  if (glyfEntry && locaEntry) {
    var useShortOffsets = indexToLocFormat === 0;
    var locaData = uncompressTable(dataView, locaEntry);
    var glyphOffsets = locaTable.parse(locaData.data, locaData.offset, font.numGlyphs, useShortOffsets);
    var glyfData = uncompressTable(dataView, glyfEntry);
    font.glyphs = glyf.parse(glyfData.data, glyfData.offset, glyphOffsets, font, options);
  } else if (cffEntry) {
    var cffData = uncompressTable(dataView, cffEntry);
    cffTable.parse(cffData.data, cffData.offset, font, options);
  } else throw new Error("Font doesn't contain TrueType or CFF outlines.");
  var hmtxData = uncompressTable(dataView, hmtxEntry);
  hmtxTable.parse(font, hmtxData.data, hmtxData.offset, font.numberOfHMetrics, font.numGlyphs, font.glyphs, options);
  addGlyphNames(font, options);
  if (kernEntry) {
    var kernData = uncompressTable(dataView, kernEntry);
    font.kerningPairs = kernTable.parse(kernData.data, kernData.offset);
  } else font.kerningPairs = {};
  if (gdefEntry) {
    var gdefData = uncompressTable(dataView, gdefEntry);
    font.tables.gdef = gdefTable.parse(gdefData.data, gdefData.offset);
  }
  if (gposEntry) {
    var gposData = uncompressTable(dataView, gposEntry);
    font.tables.gpos = gposTable.parse(gposData.data, gposData.offset);
    font.position.init();
  }
  if (gsubEntry) {
    var gsubData = uncompressTable(dataView, gsubEntry);
    font.tables.gsub = gsubTable.parse(gsubData.data, gsubData.offset);
  }
  if (fvarEntry) {
    var fvarData = uncompressTable(dataView, fvarEntry);
    font.tables.fvar = fvarTable.parse(fvarData.data, fvarData.offset, font.names);
  }
  if (metaEntry) {
    var metaData = uncompressTable(dataView, metaEntry);
    font.tables.meta = metaTable.parse(metaData.data, metaData.offset);
    font.metas = font.tables.meta;
  }
  return font;
}
__name(parseBuffer, "parseBuffer");
function load(path, callback, options) {
  options = options ?? {};
  var isNode = typeof window > "u";
  var loader = isNode && !options.isUrl ? loadFromFile : loadFromUrl;
  return new Promise(function (resolve, reject) {
    loader(path, function (error, arrayBuffer) {
      if (error) {
        if (callback) return callback(error);
        reject(error);
      }
      var font;
      try {
        font = parseBuffer(arrayBuffer, options);
      } catch (error) {
        if (callback) return callback(error, null);
        reject(error);
      }
      if (callback) return callback(null, font);
      resolve(font);
    });
  });
}
__name(load, "load");
function loadSync(path, options) {
  var fs = requireFs();
  var buffer = fs.readFileSync(path);
  return parseBuffer(nodeBufferToArrayBuffer(buffer), options);
}
__name(loadSync, "loadSync");
