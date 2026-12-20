var utf16 = "utf-16";
var macScriptEncodings = {
  0: "macintosh",
  1: "x-mac-japanese",
  2: "x-mac-chinesetrad",
  3: "x-mac-korean",
  6: "x-mac-greek",
  7: "x-mac-cyrillic",
  9: "x-mac-devanagai",
  10: "x-mac-gurmukhi",
  11: "x-mac-gujarati",
  12: "x-mac-oriya",
  13: "x-mac-bengali",
  14: "x-mac-tamil",
  15: "x-mac-telugu",
  16: "x-mac-kannada",
  17: "x-mac-malayalam",
  18: "x-mac-sinhalese",
  19: "x-mac-burmese",
  20: "x-mac-khmer",
  21: "x-mac-thai",
  22: "x-mac-lao",
  23: "x-mac-georgian",
  24: "x-mac-armenian",
  25: "x-mac-chinesesimp",
  26: "x-mac-tibetan",
  27: "x-mac-mongolian",
  28: "x-mac-ethiopic",
  29: "x-mac-ce",
  30: "x-mac-vietnamese",
  31: "x-mac-extarabic",
};
var macLanguageEncodings = {
  15: "x-mac-icelandic",
  17: "x-mac-turkish",
  18: "x-mac-croatian",
  24: "x-mac-ce",
  25: "x-mac-ce",
  26: "x-mac-ce",
  27: "x-mac-ce",
  28: "x-mac-ce",
  30: "x-mac-icelandic",
  37: "x-mac-romanian",
  38: "x-mac-ce",
  39: "x-mac-ce",
  40: "x-mac-ce",
  143: "x-mac-inuit",
  146: "x-mac-gaelic",
};
function getEncoding(platformID, encodingID, languageID) {
  switch (platformID) {
    case 0:
      return utf16;
    case 1:
      return macLanguageEncodings[languageID] || macScriptEncodings[encodingID];
    case 3:
      if (encodingID === 1 || encodingID === 10) return utf16;
      break;
  }
}
__name(getEncoding, "getEncoding");
function parseNameTable(data, start, languages) {
  for (
    var names = {},
      parser = new opentypeParse.Parser(data, start),
      format = parser.parseUShort(),
      count = parser.parseUShort(),
      stringOffset = parser.offset + parser.parseUShort(),
      i = 0;
    i < count;
    i++
  ) {
    var platformID = parser.parseUShort();
    var encodingID = parser.parseUShort();
    var languageID = parser.parseUShort();
    var nameID = parser.parseUShort();
    var name = nameTableNames[nameID] || nameID;
    var length = parser.parseUShort();
    var offset = parser.parseUShort();
    var language = getLanguageCode(platformID, languageID, languages);
    var encoding = getEncoding(platformID, encodingID, languageID);
    if (encoding !== void 0 && language !== void 0) {
      var text = void 0;
      if (encoding === utf16) {
        text = opentypeDecode.UTF16(data, stringOffset + offset, length);
      } else {
        text = opentypeDecode.MACSTRING(data, stringOffset + offset, length, encoding);
      }
      if (text) {
        var translations = names[name];
        if (translations === void 0) {
          translations = names[name] = {};
        }
        translations[language] = text;
      }
    }
  }
  var languageTagCount = 0;
  if (format === 1) {
    languageTagCount = parser.parseUShort();
  }
  return names;
}
__name(parseNameTable, "parseNameTable");
function reverseDict(dict) {
  var reversed = {};
  for (var key in dict) reversed[dict[key]] = parseInt(key);
  return reversed;
}
__name(reverseDict, "reverseDict");
function makeNameRecord(platformID, encodingID, languageID, nameID, length, offset) {
  return new table.Record("NameRecord", [
    { name: "platformID", type: "USHORT", value: platformID },
    { name: "encodingID", type: "USHORT", value: encodingID },
    { name: "languageID", type: "USHORT", value: languageID },
    { name: "nameID", type: "USHORT", value: nameID },
    { name: "length", type: "USHORT", value: length },
    { name: "offset", type: "USHORT", value: offset },
  ]);
}
__name(makeNameRecord, "makeNameRecord");
function findSubArray(needle, haystack) {
  var length = needle.length;
  var limit = haystack.length - length + 1;
  e: for (var start = 0; start < limit; start++)
    for (; start < limit; start++) {
      for (var offset = 0; offset < length; offset++) if (haystack[start + offset] !== needle[offset]) continue e;
      return start;
    }
  return -1;
}
__name(findSubArray, "findSubArray");
function addStringToPool(string, pool) {
  var offset = findSubArray(string, pool);
  if (offset < 0) {
    offset = pool.length;
    for (var i = 0, length = string.length; i < length; ++i) pool.push(string[i]);
  }
  return offset;
}
__name(addStringToPool, "addStringToPool");
function makeNameTable(names, languageTags) {
  var nameID;
  var nameIds = [];
  var namesById = {};
  var nameIdByName = reverseDict(nameTableNames);
  for (var name in names) {
    var nameIdKey = nameIdByName[name];
    if (nameIdKey === void 0) {
      nameIdKey = name;
    }
    nameID = parseInt(nameIdKey);
    if (isNaN(nameID))
      throw new Error('Name table entry "' + name + '" does not exist, see nameTableNames for complete list.');
    namesById[nameID] = names[name];
    nameIds.push(nameID);
  }
  for (
    var macLanguageIds = reverseDict(macLanguages),
      windowsLanguageIds = reverseDict(windowsLanguages),
      records = [],
      stringPool = [],
      i = 0;
    i < nameIds.length;
    i++
  ) {
    nameID = nameIds[i];
    var translations = namesById[nameID];
    for (var language in translations) {
      var text = translations[language];
      var platformID = 1;
      var languageID = macLanguageIds[language];
      var encodingID = macLanguageToScript[languageID];
      var encoding = getEncoding(platformID, encodingID, languageID);
      var macString = opentypeEncode.MACSTRING(text, encoding);
      if (macString === void 0) {
        platformID = 0;
        languageID = languageTags.indexOf(language);
        if (languageID < 0) {
          languageID = languageTags.length;
          languageTags.push(language);
        }
        encodingID = 4;
        macString = opentypeEncode.UTF16(text);
      }
      var stringOffset = addStringToPool(macString, stringPool);
      records.push(makeNameRecord(platformID, encodingID, languageID, nameID, macString.length, stringOffset));
      var windowsLanguageID = windowsLanguageIds[language];
      if (windowsLanguageID !== void 0) {
        var utf16String = opentypeEncode.UTF16(text);
        var windowsStringOffset = addStringToPool(utf16String, stringPool);
        records.push(makeNameRecord(3, 1, windowsLanguageID, nameID, utf16String.length, windowsStringOffset));
      }
    }
  }
  records.sort(function (first, second) {
    return (
      first.platformID - second.platformID ||
      first.encodingID - second.encodingID ||
      first.languageID - second.languageID ||
      first.nameID - second.nameID
    );
  });
  for (
    var nameTable = new table.Table("name", [
        { name: "format", type: "USHORT", value: 0 },
        { name: "count", type: "USHORT", value: records.length },
        { name: "stringOffset", type: "USHORT", value: 6 + records.length * 12 },
      ]),
      recordIndex = 0;
    recordIndex < records.length;
    recordIndex++
  )
    nameTable.fields.push({ name: "record_" + recordIndex, type: "RECORD", value: records[recordIndex] });
  nameTable.fields.push({ name: "strings", type: "LITERAL", value: stringPool });
  return nameTable;
}
__name(makeNameTable, "makeNameTable");
