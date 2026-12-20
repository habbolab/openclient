var gsubTable = { parse: parseGsubTable, make: makeGsubTable };
function parseMetaTable(i, e) {
  var t = new opentypeParse.Parser(i, e);
  var r = t.parseULong();
  check.argument(r === 1, "Unsupported META table version.");
  t.parseULong();
  t.parseULong();
  for (var a = t.parseULong(), s = {}, o = 0; o < a; o++) {
    var d = t.parseTag();
    var c = t.parseULong();
    var f = t.parseULong();
    var l = opentypeDecode.UTF8(i, e + c, f);
    s[d] = l;
  }
  return s;
}
__name(parseMetaTable, "parseMetaTable");
function makeMetaTable(i) {
  var length = Object.keys(i).length;
  var t = "";
  var r = 16 + length * 12;
  var a = new table.Table("meta", [
    { name: "version", type: "ULONG", value: 1 },
    { name: "flags", type: "ULONG", value: 0 },
    { name: "offset", type: "ULONG", value: r },
    { name: "numTags", type: "ULONG", value: length },
  ]);
  for (var s in i) {
    var o = t.length;
    t += i[s];
    a.fields.push({ name: "tag " + s, type: "TAG", value: s });
    a.fields.push({ name: "offset " + s, type: "ULONG", value: r + o });
    a.fields.push({ name: "length " + s, type: "ULONG", value: i[s].length });
  }
  a.fields.push({ name: "stringPool", type: "CHARARRAY", value: t });
  return a;
}
__name(makeMetaTable, "makeMetaTable");
