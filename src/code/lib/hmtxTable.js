var hmtxTable = { parse: parseHmtxTable, make: makeHmtxTable };
function makeLtagTable(i) {
  for (
    var e = new table.Table("ltag", [
        { name: "version", type: "ULONG", value: 1 },
        { name: "flags", type: "ULONG", value: 0 },
        { name: "numTags", type: "ULONG", value: i.length },
      ]),
      t = "",
      r = 12 + i.length * 4,
      a = 0;
    a < i.length;
    ++a
  ) {
    var s = t.indexOf(i[a]);
    if (s < 0) {
      s = t.length;
      t += i[a];
    }
    e.fields.push({ name: "offset " + a, type: "USHORT", value: r + s });
    e.fields.push({ name: "length " + a, type: "USHORT", value: i[a].length });
  }
  e.fields.push({ name: "stringPool", type: "CHARARRAY", value: t });
  return e;
}
__name(makeLtagTable, "makeLtagTable");
function parseLtagTable(i, e) {
  var t = new opentypeParse.Parser(i, e);
  var r = t.parseULong();
  check.argument(r === 1, "Unsupported ltag table version.");
  t.skip("uLong", 1);
  for (var a = t.parseULong(), s = [], o = 0; o < a; o++) {
    for (var d = "", c = e + t.parseUShort(), f = t.parseUShort(), l = c; l < c + f; ++l)
      d += String.fromCharCode(i.getInt8(l));
    s.push(d);
  }
  return s;
}
__name(parseLtagTable, "parseLtagTable");
