var gsubSubtableMakers = new Array(9);
gsubSubtableMakers[1] = __name(function (subtable) {
  return subtable.substFormat === 1
    ? new table.Table("substitutionTable", [
        { name: "substFormat", type: "USHORT", value: 1 },
        { name: "coverage", type: "TABLE", value: new table.Coverage(subtable.coverage) },
        { name: "deltaGlyphID", type: "USHORT", value: subtable.deltaGlyphId },
      ])
    : new table.Table(
        "substitutionTable",
        [
          { name: "substFormat", type: "USHORT", value: 2 },
          { name: "coverage", type: "TABLE", value: new table.Coverage(subtable.coverage) },
        ].concat(table.ushortList("substitute", subtable.substitute)),
      );
}, "makeLookup1");
gsubSubtableMakers[2] = __name(function (subtable) {
  check.assert(subtable.substFormat === 1, "Lookup type 2 substFormat must be 1.");
  return new table.Table(
    "substitutionTable",
    [
      { name: "substFormat", type: "USHORT", value: 1 },
      { name: "coverage", type: "TABLE", value: new table.Coverage(subtable.coverage) },
    ].concat(
      table.tableList("seqSet", subtable.sequences, function (sequence) {
        return new table.Table("sequenceSetTable", table.ushortList("sequence", sequence));
      }),
    ),
  );
}, "makeLookup2");
gsubSubtableMakers[3] = __name(function (subtable) {
  check.assert(subtable.substFormat === 1, "Lookup type 3 substFormat must be 1.");
  return new table.Table(
    "substitutionTable",
    [
      { name: "substFormat", type: "USHORT", value: 1 },
      { name: "coverage", type: "TABLE", value: new table.Coverage(subtable.coverage) },
    ].concat(
      table.tableList("altSet", subtable.alternateSets, function (alternates) {
        return new table.Table("alternateSetTable", table.ushortList("alternate", alternates));
      }),
    ),
  );
}, "makeLookup3");
gsubSubtableMakers[4] = __name(function (subtable) {
  check.assert(subtable.substFormat === 1, "Lookup type 4 substFormat must be 1.");
  return new table.Table(
    "substitutionTable",
    [
      { name: "substFormat", type: "USHORT", value: 1 },
      { name: "coverage", type: "TABLE", value: new table.Coverage(subtable.coverage) },
    ].concat(
      table.tableList("ligSet", subtable.ligatureSets, function (ligatureSet) {
        return new table.Table(
          "ligatureSetTable",
          table.tableList("ligature", ligatureSet, function (ligature) {
            return new table.Table(
              "ligatureTable",
              [{ name: "ligGlyph", type: "USHORT", value: ligature.ligGlyph }].concat(
                table.ushortList("component", ligature.components, ligature.components.length + 1),
              ),
            );
          }),
        );
      }),
    ),
  );
}, "makeLookup4");
gsubSubtableMakers[6] = __name(function (subtable) {
  if (subtable.substFormat === 1) {
    var chainContextFormat1 = new table.Table(
      "chainContextTable",
      [
        { name: "substFormat", type: "USHORT", value: subtable.substFormat },
        { name: "coverage", type: "TABLE", value: new table.Coverage(subtable.coverage) },
      ].concat(
        table.tableList("chainRuleSet", subtable.chainRuleSets, function (chainRuleSet) {
          return new table.Table(
            "chainRuleSetTable",
            table.tableList("chainRule", chainRuleSet, function (chainRule) {
              var fields = table
                .ushortList("backtrackGlyph", chainRule.backtrack, chainRule.backtrack.length)
                .concat(table.ushortList("inputGlyph", chainRule.input, chainRule.input.length + 1))
                .concat(table.ushortList("lookaheadGlyph", chainRule.lookahead, chainRule.lookahead.length))
                .concat(table.ushortList("substitution", [], chainRule.lookupRecords.length));
              chainRule.lookupRecords.forEach(function (record, index) {
                fields = fields
                  .concat({ name: "sequenceIndex" + index, type: "USHORT", value: record.sequenceIndex })
                  .concat({ name: "lookupListIndex" + index, type: "USHORT", value: record.lookupListIndex });
              });
              return new table.Table("chainRuleTable", fields);
            }),
          );
        }),
      ),
    );
    return chainContextFormat1;
  } else if (subtable.substFormat === 2) check.assert(false, "lookup type 6 format 2 is not yet supported.");
  else if (subtable.substFormat === 3) {
    var fields = [{ name: "substFormat", type: "USHORT", value: subtable.substFormat }];
    fields.push({ name: "backtrackGlyphCount", type: "USHORT", value: subtable.backtrackCoverage.length });
    subtable.backtrackCoverage.forEach(function (coverage, index) {
      fields.push({ name: "backtrackCoverage" + index, type: "TABLE", value: new table.Coverage(coverage) });
    });
    fields.push({ name: "inputGlyphCount", type: "USHORT", value: subtable.inputCoverage.length });
    subtable.inputCoverage.forEach(function (coverage, index) {
      fields.push({ name: "inputCoverage" + index, type: "TABLE", value: new table.Coverage(coverage) });
    });
    fields.push({ name: "lookaheadGlyphCount", type: "USHORT", value: subtable.lookaheadCoverage.length });
    subtable.lookaheadCoverage.forEach(function (coverage, index) {
      fields.push({ name: "lookaheadCoverage" + index, type: "TABLE", value: new table.Coverage(coverage) });
    });
    fields.push({ name: "substitutionCount", type: "USHORT", value: subtable.lookupRecords.length });
    subtable.lookupRecords.forEach(function (record, index) {
      fields = fields
        .concat({ name: "sequenceIndex" + index, type: "USHORT", value: record.sequenceIndex })
        .concat({ name: "lookupListIndex" + index, type: "USHORT", value: record.lookupListIndex });
    });
    var chainContextFormat3 = new table.Table("chainContextTable", fields);
    return chainContextFormat3;
  }
  check.assert(false, "lookup type 6 format must be 1, 2 or 3.");
}, "makeLookup6");
function makeGsubTable(gsub) {
  return new table.Table("GSUB", [
    { name: "version", type: "ULONG", value: 65536 },
    { name: "scripts", type: "TABLE", value: new table.ScriptList(gsub.scripts) },
    { name: "features", type: "TABLE", value: new table.FeatureList(gsub.features) },
    { name: "lookups", type: "TABLE", value: new table.LookupList(gsub.lookups, gsubSubtableMakers) },
  ]);
}
__name(makeGsubTable, "makeGsubTable");
