var charStringEncodeCache = typeof WeakMap == "function" && new WeakMap();
opentypeEncode.CHARSTRING = function (charString) {
  if (charStringEncodeCache) {
    var cached = charStringEncodeCache.get(charString);
    if (cached !== void 0) return cached;
  }
  for (var bytes = [], length = charString.length, i = 0; i < length; i += 1) {
    var command = charString[i];
    bytes = bytes.concat(opentypeEncode[command.type](command.value));
  }
  if (charStringEncodeCache) {
    charStringEncodeCache.set(charString, bytes);
  }
  return bytes;
};
opentypeSizeOf.CHARSTRING = function (charString) {
  return opentypeEncode.CHARSTRING(charString).length;
};
opentypeEncode.OBJECT = function (object) {
  var encoder = opentypeEncode[object.type];
  check.argument(encoder !== void 0, "No encoding function for type " + object.type);
  return encoder(object.value);
};
opentypeSizeOf.OBJECT = function (object) {
  var sizer = opentypeSizeOf[object.type];
  check.argument(sizer !== void 0, "No sizeOf function for type " + object.type);
  return sizer(object.value);
};
opentypeEncode.TABLE = function (table) {
  for (
    var bytes = [], length = table.fields.length, subtableBytes = [], subtableOffsets = [], fieldIndex = 0;
    fieldIndex < length;
    fieldIndex += 1
  ) {
    var field = table.fields[fieldIndex];
    var encoder = opentypeEncode[field.type];
    check.argument(encoder !== void 0, "No encoding function for field type " + field.type + " (" + field.name + ")");
    var fieldValue = table[field.name];
    if (fieldValue === void 0) {
      fieldValue = field.value;
    }
    var encodedValue = encoder(fieldValue);
    if (field.type === "TABLE") {
      subtableOffsets.push(bytes.length);
      bytes = bytes.concat([0, 0]);
      subtableBytes.push(encodedValue);
    } else {
      bytes = bytes.concat(encodedValue);
    }
  }
  for (var i = 0; i < subtableBytes.length; i += 1) {
    var offsetPosition = subtableOffsets[i];
    var subtableOffset = bytes.length;
    check.argument(subtableOffset < 65536, "Table " + table.tableName + " too big.");
    bytes[offsetPosition] = subtableOffset >> 8;
    bytes[offsetPosition + 1] = subtableOffset & 255;
    bytes = bytes.concat(subtableBytes[i]);
  }
  return bytes;
};
opentypeSizeOf.TABLE = function (table) {
  for (var size = 0, length = table.fields.length, i = 0; i < length; i += 1) {
    var field = table.fields[i];
    var sizer = opentypeSizeOf[field.type];
    check.argument(sizer !== void 0, "No sizeOf function for field type " + field.type + " (" + field.name + ")");
    var fieldValue = table[field.name];
    if (fieldValue === void 0) {
      fieldValue = field.value;
    }
    size += sizer(fieldValue);
    if (field.type === "TABLE") {
      size += 2;
    }
  }
  return size;
};
opentypeEncode.RECORD = opentypeEncode.TABLE;
opentypeSizeOf.RECORD = opentypeSizeOf.TABLE;
opentypeEncode.LITERAL = function (value) {
  return value;
};
opentypeSizeOf.LITERAL = function (value) {
  return value.length;
};
function Table(tableName, fields, values) {
  if (fields.length && (fields[0].name !== "coverageFormat" || fields[0].value === 1))
    for (var i = 0; i < fields.length; i += 1) {
      var field = fields[i];
      this[field.name] = field.value;
    }
  this.tableName = tableName;
  this.fields = fields;
  if (values)
    for (var keys = Object.keys(values), keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
      var key = keys[keyIndex];
      var value = values[key];
      if (this[key] !== void 0) {
        this[key] = value;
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
function ushortList(prefix, values, count) {
  if (count === void 0) {
    count = values.length;
  }
  var fieldList = new Array(values.length + 1);
  fieldList[0] = { name: prefix + "Count", type: "USHORT", value: count };
  for (var i = 0; i < values.length; i++) fieldList[i + 1] = { name: prefix + i, type: "USHORT", value: values[i] };
  return fieldList;
}
__name(ushortList, "ushortList");
function tableList(prefix, items, buildTable) {
  var length = items.length;
  var fieldList = new Array(length + 1);
  fieldList[0] = { name: prefix + "Count", type: "USHORT", value: length };
  for (var i = 0; i < length; i++)
    fieldList[i + 1] = { name: prefix + i, type: "TABLE", value: buildTable(items[i], i) };
  return fieldList;
}
__name(tableList, "tableList");
function recordList(prefix, items, buildRecord) {
  var length = items.length;
  var fieldList = [];
  fieldList[0] = { name: prefix + "Count", type: "USHORT", value: length };
  for (var i = 0; i < length; i++) fieldList = fieldList.concat(buildRecord(items[i], i));
  return fieldList;
}
__name(recordList, "recordList");
function Coverage(coverage) {
  if (coverage.format === 1) {
    Table.call(
      this,
      "coverageTable",
      [{ name: "coverageFormat", type: "USHORT", value: 1 }].concat(ushortList("glyph", coverage.glyphs)),
    );
  } else {
    if (coverage.format === 2) {
      Table.call(
        this,
        "coverageTable",
        [{ name: "coverageFormat", type: "USHORT", value: 2 }].concat(
          recordList("rangeRecord", coverage.ranges, function (range) {
            return [
              { name: "startGlyphID", type: "USHORT", value: range.start },
              { name: "endGlyphID", type: "USHORT", value: range.end },
              { name: "startCoverageIndex", type: "USHORT", value: range.index },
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
function ScriptList(scriptRecords) {
  Table.call(
    this,
    "scriptListTable",
    recordList("scriptRecord", scriptRecords, function (scriptRecord, index) {
      var script = scriptRecord.script;
      var defaultLangSys = script.defaultLangSys;
      check.assert(
        !!defaultLangSys,
        "Unable to write GSUB: script " + scriptRecord.tag + " has no default language system.",
      );
      return [
        { name: "scriptTag" + index, type: "TAG", value: scriptRecord.tag },
        {
          name: "script" + index,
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
              recordList("langSys", script.langSysRecords, function (langSysRecord, index) {
                var langSys = langSysRecord.langSys;
                return [
                  { name: "langSysTag" + index, type: "TAG", value: langSysRecord.tag },
                  {
                    name: "langSys" + index,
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
function FeatureList(featureRecords) {
  Table.call(
    this,
    "featureListTable",
    recordList("featureRecord", featureRecords, function (featureRecord, index) {
      var feature = featureRecord.feature;
      return [
        { name: "featureTag" + index, type: "TAG", value: featureRecord.tag },
        {
          name: "feature" + index,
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
function LookupList(lookups, subtableBuilders) {
  Table.call(
    this,
    "lookupListTable",
    tableList("lookup", lookups, function (lookup) {
      var buildSubtable = subtableBuilders[lookup.lookupType];
      check.assert(!!buildSubtable, "Unable to write GSUB lookup type " + lookup.lookupType + " tables.");
      return new Table(
        "lookupTable",
        [
          { name: "lookupType", type: "USHORT", value: lookup.lookupType },
          { name: "lookupFlag", type: "USHORT", value: lookup.lookupFlag },
        ].concat(tableList("subtable", lookup.subtables, buildSubtable)),
      );
    }),
  );
}
__name(LookupList, "LookupList");
LookupList.prototype = Object.create(Table.prototype);
LookupList.prototype.constructor = LookupList;
