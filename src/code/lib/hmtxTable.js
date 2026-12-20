var hmtxTable = { parse: parseHmtxTable, make: makeHmtxTable };
function makeLtagTable(tags) {
  for (
    var ltag = new table.Table("ltag", [
        { name: "version", type: "ULONG", value: 1 },
        { name: "flags", type: "ULONG", value: 0 },
        { name: "numTags", type: "ULONG", value: tags.length },
      ]),
      stringPool = "",
      dataOffset = 12 + tags.length * 4,
      tagIndex = 0;
    tagIndex < tags.length;
    ++tagIndex
  ) {
    var stringOffset = stringPool.indexOf(tags[tagIndex]);
    if (stringOffset < 0) {
      stringOffset = stringPool.length;
      stringPool += tags[tagIndex];
    }
    ltag.fields.push({ name: "offset " + tagIndex, type: "USHORT", value: dataOffset + stringOffset });
    ltag.fields.push({ name: "length " + tagIndex, type: "USHORT", value: tags[tagIndex].length });
  }
  ltag.fields.push({ name: "stringPool", type: "CHARARRAY", value: stringPool });
  return ltag;
}
__name(makeLtagTable, "makeLtagTable");
function parseLtagTable(data, start) {
  var parser = new opentypeParse.Parser(data, start);
  var version = parser.parseULong();
  check.argument(version === 1, "Unsupported ltag table version.");
  parser.skip("uLong", 1);
  for (var numTags = parser.parseULong(), tags = [], tagIndex = 0; tagIndex < numTags; tagIndex++) {
    for (
      var tag = "",
        stringStart = start + parser.parseUShort(),
        stringLength = parser.parseUShort(),
        charOffset = stringStart;
      charOffset < stringStart + stringLength;
      ++charOffset
    )
      tag += String.fromCharCode(data.getInt8(charOffset));
    tags.push(tag);
  }
  return tags;
}
__name(parseLtagTable, "parseLtagTable");
