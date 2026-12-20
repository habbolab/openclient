var charStringEncodeCache = typeof WeakMap == "function" && new WeakMap();
opentypeEncode.CHARSTRING = function (i) {
  if (charStringEncodeCache) {
    var e = charStringEncodeCache.get(i);
    if (e !== void 0) return e;
  }
  for (var t = [], length = i.length, a = 0; a < length; a += 1) {
    var s = i[a];
    t = t.concat(opentypeEncode[s.type](s.value));
  }
  if (charStringEncodeCache) {
    charStringEncodeCache.set(i, t);
  }
  return t;
};
opentypeSizeOf.CHARSTRING = function (i) {
  return opentypeEncode.CHARSTRING(i).length;
};
opentypeEncode.OBJECT = function (i) {
  var e = opentypeEncode[i.type];
  check.argument(e !== void 0, "No encoding function for type " + i.type);
  return e(i.value);
};
opentypeSizeOf.OBJECT = function (i) {
  var e = opentypeSizeOf[i.type];
  check.argument(e !== void 0, "No sizeOf function for type " + i.type);
  return e(i.value);
};
opentypeEncode.TABLE = function (i) {
  for (var e = [], length = i.fields.length, r = [], a = [], s = 0; s < length; s += 1) {
    var o = i.fields[s];
    var d = opentypeEncode[o.type];
    check.argument(d !== void 0, "No encoding function for field type " + o.type + " (" + o.name + ")");
    var c = i[o.name];
    if (c === void 0) {
      c = o.value;
    }
    var f = d(c);
    if (o.type === "TABLE") {
      a.push(e.length);
      e = e.concat([0, 0]);
      r.push(f);
    } else {
      e = e.concat(f);
    }
  }
  for (var l = 0; l < r.length; l += 1) {
    var b = a[l];
    var _ = e.length;
    check.argument(_ < 65536, "Table " + i.tableName + " too big.");
    e[b] = _ >> 8;
    e[b + 1] = _ & 255;
    e = e.concat(r[l]);
  }
  return e;
};
opentypeSizeOf.TABLE = function (i) {
  for (var e = 0, length = i.fields.length, r = 0; r < length; r += 1) {
    var a = i.fields[r];
    var s = opentypeSizeOf[a.type];
    check.argument(s !== void 0, "No sizeOf function for field type " + a.type + " (" + a.name + ")");
    var o = i[a.name];
    if (o === void 0) {
      o = a.value;
    }
    e += s(o);
    if (a.type === "TABLE") {
      e += 2;
    }
  }
  return e;
};
opentypeEncode.RECORD = opentypeEncode.TABLE;
opentypeSizeOf.RECORD = opentypeSizeOf.TABLE;
opentypeEncode.LITERAL = function (i) {
  return i;
};
opentypeSizeOf.LITERAL = function (i) {
  return i.length;
};
function Table(tableName, fields, t) {
  if (fields.length && (fields[0].name !== "coverageFormat" || fields[0].value === 1))
    for (var i = 0; i < fields.length; i += 1) {
      var a = fields[i];
      this[a.name] = a.value;
    }
  this.tableName = tableName;
  this.fields = fields;
  if (t)
    for (var s = Object.keys(t), o = 0; o < s.length; o += 1) {
      var d = s[o];
      var c = t[d];
      if (this[d] !== void 0) {
        this[d] = c;
      }
    }
}
__name(Table, "Table");
Table.prototype.encode = function () {
  return opentypeEncode.TABLE(this);
};
Table.prototype.sizeOf = function () {
  return opentypeSizeOf.TABLE(this);
};
function ushortList(i, e, t) {
  if (t === void 0) {
    t = e.length;
  }
  var r = new Array(e.length + 1);
  r[0] = { name: i + "Count", type: "USHORT", value: t };
  for (var a = 0; a < e.length; a++) r[a + 1] = { name: i + a, type: "USHORT", value: e[a] };
  return r;
}
__name(ushortList, "ushortList");
function tableList(i, e, t) {
  var length = e.length;
  var a = new Array(length + 1);
  a[0] = { name: i + "Count", type: "USHORT", value: length };
  for (var s = 0; s < length; s++) a[s + 1] = { name: i + s, type: "TABLE", value: t(e[s], s) };
  return a;
}
__name(tableList, "tableList");
function recordList(i, e, t) {
  var length = e.length;
  var a = [];
  a[0] = { name: i + "Count", type: "USHORT", value: length };
  for (var s = 0; s < length; s++) a = a.concat(t(e[s], s));
  return a;
}
__name(recordList, "recordList");
function Coverage(i) {
  if (i.format === 1) {
    Table.call(
      this,
      "coverageTable",
      [{ name: "coverageFormat", type: "USHORT", value: 1 }].concat(ushortList("glyph", i.glyphs)),
    );
  } else {
    if (i.format === 2) {
      Table.call(
        this,
        "coverageTable",
        [{ name: "coverageFormat", type: "USHORT", value: 2 }].concat(
          recordList("rangeRecord", i.ranges, function (e) {
            return [
              { name: "startGlyphID", type: "USHORT", value: e.start },
              { name: "endGlyphID", type: "USHORT", value: e.end },
              { name: "startCoverageIndex", type: "USHORT", value: e.index },
            ];
          }),
        ),
      );
    } else {
      check.assert(false, "Coverage format must be 1 or 2.");
    }
  }
}
__name(Coverage, "Coverage");
Coverage.prototype = Object.create(Table.prototype);
Coverage.prototype.constructor = Coverage;
function ScriptList(i) {
  Table.call(
    this,
    "scriptListTable",
    recordList("scriptRecord", i, function (e, t) {
      var script = e.script;
      var defaultLangSys = script.defaultLangSys;
      check.assert(!!defaultLangSys, "Unable to write GSUB: script " + e.tag + " has no default language system.");
      return [
        { name: "scriptTag" + t, type: "TAG", value: e.tag },
        {
          name: "script" + t,
          type: "TABLE",
          value: new Table(
            "scriptTable",
            [
              {
                name: "defaultLangSys",
                type: "TABLE",
                value: new Table(
                  "defaultLangSys",
                  [
                    { name: "lookupOrder", type: "USHORT", value: 0 },
                    { name: "reqFeatureIndex", type: "USHORT", value: defaultLangSys.reqFeatureIndex },
                  ].concat(ushortList("featureIndex", defaultLangSys.featureIndexes)),
                ),
              },
            ].concat(
              recordList("langSys", script.langSysRecords, function (s, o) {
                var langSys = s.langSys;
                return [
                  { name: "langSysTag" + o, type: "TAG", value: s.tag },
                  {
                    name: "langSys" + o,
                    type: "TABLE",
                    value: new Table(
                      "langSys",
                      [
                        { name: "lookupOrder", type: "USHORT", value: 0 },
                        { name: "reqFeatureIndex", type: "USHORT", value: langSys.reqFeatureIndex },
                      ].concat(ushortList("featureIndex", langSys.featureIndexes)),
                    ),
                  },
                ];
              }),
            ),
          ),
        },
      ];
    }),
  );
}
__name(ScriptList, "ScriptList");
ScriptList.prototype = Object.create(Table.prototype);
ScriptList.prototype.constructor = ScriptList;
function FeatureList(i) {
  Table.call(
    this,
    "featureListTable",
    recordList("featureRecord", i, function (e, t) {
      var feature = e.feature;
      return [
        { name: "featureTag" + t, type: "TAG", value: e.tag },
        {
          name: "feature" + t,
          type: "TABLE",
          value: new Table(
            "featureTable",
            [{ name: "featureParams", type: "USHORT", value: feature.featureParams }].concat(
              ushortList("lookupListIndex", feature.lookupListIndexes),
            ),
          ),
        },
      ];
    }),
  );
}
__name(FeatureList, "FeatureList");
FeatureList.prototype = Object.create(Table.prototype);
FeatureList.prototype.constructor = FeatureList;
function LookupList(i, e) {
  Table.call(
    this,
    "lookupListTable",
    tableList("lookup", i, function (t) {
      var r = e[t.lookupType];
      check.assert(!!r, "Unable to write GSUB lookup type " + t.lookupType + " tables.");
      return new Table(
        "lookupTable",
        [
          { name: "lookupType", type: "USHORT", value: t.lookupType },
          { name: "lookupFlag", type: "USHORT", value: t.lookupFlag },
        ].concat(tableList("subtable", t.subtables, r)),
      );
    }),
  );
}
__name(LookupList, "LookupList");
LookupList.prototype = Object.create(Table.prototype);
LookupList.prototype.constructor = LookupList;
