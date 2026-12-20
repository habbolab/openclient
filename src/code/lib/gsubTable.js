var gsubTable = { parse: parseGsubTable, make: makeGsubTable };
function parseMetaTable(data, start) {
  var parser = new opentypeParse.Parser(data, start);
  var version = parser.parseULong();
  check.argument(version === 1, "Unsupported META table version.");
  parser.parseULong();
  parser.parseULong();
  for (var dataMapCount = parser.parseULong(), metadata = {}, mapIndex = 0; mapIndex < dataMapCount; mapIndex++) {
    var tag = parser.parseTag();
    var dataOffset = parser.parseULong();
    var dataLength = parser.parseULong();
    var text = opentypeDecode.UTF8(data, start + dataOffset, dataLength);
    metadata[tag] = text;
  }
  return metadata;
}
__name(parseMetaTable, "parseMetaTable");
function makeMetaTable(metadata) {
  var length = Object.keys(metadata).length;
  var stringPool = "";
  var dataOffset = 16 + length * 12;
  var metaTable = new table.Table("meta", [
    { name: "version", type: "ULONG", value: 1 },
    { name: "flags", type: "ULONG", value: 0 },
    { name: "offset", type: "ULONG", value: dataOffset },
    { name: "numTags", type: "ULONG", value: length },
  ]);
  for (var tag in metadata) {
    var poolOffset = stringPool.length;
    stringPool += metadata[tag];
    metaTable.fields.push({ name: "tag " + tag, type: "TAG", value: tag });
    metaTable.fields.push({ name: "offset " + tag, type: "ULONG", value: dataOffset + poolOffset });
    metaTable.fields.push({ name: "length " + tag, type: "ULONG", value: metadata[tag].length });
  }
  metaTable.fields.push({ name: "stringPool", type: "CHARARRAY", value: stringPool });
  return metaTable;
}
__name(makeMetaTable, "makeMetaTable");
