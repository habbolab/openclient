var gsubSubtableMakers = new Array(9);
gsubSubtableMakers[1] = __name(function (e) {
  return e.substFormat === 1
    ? new table.Table("substitutionTable", [
        { name: "substFormat", type: "USHORT", value: 1 },
        { name: "coverage", type: "TABLE", value: new table.Coverage(e.coverage) },
        { name: "deltaGlyphID", type: "USHORT", value: e.deltaGlyphId },
      ])
    : new table.Table(
        "substitutionTable",
        [
          { name: "substFormat", type: "USHORT", value: 2 },
          { name: "coverage", type: "TABLE", value: new table.Coverage(e.coverage) },
        ].concat(table.ushortList("substitute", e.substitute)),
      );
}, "makeLookup1");
gsubSubtableMakers[2] = __name(function (e) {
  check.assert(e.substFormat === 1, "Lookup type 2 substFormat must be 1.");
  return new table.Table(
    "substitutionTable",
    [
      { name: "substFormat", type: "USHORT", value: 1 },
      { name: "coverage", type: "TABLE", value: new table.Coverage(e.coverage) },
    ].concat(
      table.tableList("seqSet", e.sequences, function (t) {
        return new table.Table("sequenceSetTable", table.ushortList("sequence", t));
      }),
    ),
  );
}, "makeLookup2");
gsubSubtableMakers[3] = __name(function (e) {
  check.assert(e.substFormat === 1, "Lookup type 3 substFormat must be 1.");
  return new table.Table(
    "substitutionTable",
    [
      { name: "substFormat", type: "USHORT", value: 1 },
      { name: "coverage", type: "TABLE", value: new table.Coverage(e.coverage) },
    ].concat(
      table.tableList("altSet", e.alternateSets, function (t) {
        return new table.Table("alternateSetTable", table.ushortList("alternate", t));
      }),
    ),
  );
}, "makeLookup3");
gsubSubtableMakers[4] = __name(function (e) {
  check.assert(e.substFormat === 1, "Lookup type 4 substFormat must be 1.");
  return new table.Table(
    "substitutionTable",
    [
      { name: "substFormat", type: "USHORT", value: 1 },
      { name: "coverage", type: "TABLE", value: new table.Coverage(e.coverage) },
    ].concat(
      table.tableList("ligSet", e.ligatureSets, function (t) {
        return new table.Table(
          "ligatureSetTable",
          table.tableList("ligature", t, function (r) {
            return new table.Table(
              "ligatureTable",
              [{ name: "ligGlyph", type: "USHORT", value: r.ligGlyph }].concat(
                table.ushortList("component", r.components, r.components.length + 1),
              ),
            );
          }),
        );
      }),
    ),
  );
}, "makeLookup4");
gsubSubtableMakers[6] = __name(function (e) {
  if (e.substFormat === 1) {
    var t = new table.Table(
      "chainContextTable",
      [
        { name: "substFormat", type: "USHORT", value: e.substFormat },
        { name: "coverage", type: "TABLE", value: new table.Coverage(e.coverage) },
      ].concat(
        table.tableList("chainRuleSet", e.chainRuleSets, function (s) {
          return new table.Table(
            "chainRuleSetTable",
            table.tableList("chainRule", s, function (o) {
              var d = table
                .ushortList("backtrackGlyph", o.backtrack, o.backtrack.length)
                .concat(table.ushortList("inputGlyph", o.input, o.input.length + 1))
                .concat(table.ushortList("lookaheadGlyph", o.lookahead, o.lookahead.length))
                .concat(table.ushortList("substitution", [], o.lookupRecords.length));
              o.lookupRecords.forEach(function (c, f) {
                d = d
                  .concat({ name: "sequenceIndex" + f, type: "USHORT", value: c.sequenceIndex })
                  .concat({ name: "lookupListIndex" + f, type: "USHORT", value: c.lookupListIndex });
              });
              return new table.Table("chainRuleTable", d);
            }),
          );
        }),
      ),
    );
    return t;
  } else if (e.substFormat === 2) check.assert(false, "lookup type 6 format 2 is not yet supported.");
  else if (e.substFormat === 3) {
    var r = [{ name: "substFormat", type: "USHORT", value: e.substFormat }];
    r.push({ name: "backtrackGlyphCount", type: "USHORT", value: e.backtrackCoverage.length });
    e.backtrackCoverage.forEach(function (s, o) {
      r.push({ name: "backtrackCoverage" + o, type: "TABLE", value: new table.Coverage(s) });
    });
    r.push({ name: "inputGlyphCount", type: "USHORT", value: e.inputCoverage.length });
    e.inputCoverage.forEach(function (s, o) {
      r.push({ name: "inputCoverage" + o, type: "TABLE", value: new table.Coverage(s) });
    });
    r.push({ name: "lookaheadGlyphCount", type: "USHORT", value: e.lookaheadCoverage.length });
    e.lookaheadCoverage.forEach(function (s, o) {
      r.push({ name: "lookaheadCoverage" + o, type: "TABLE", value: new table.Coverage(s) });
    });
    r.push({ name: "substitutionCount", type: "USHORT", value: e.lookupRecords.length });
    e.lookupRecords.forEach(function (s, o) {
      r = r
        .concat({ name: "sequenceIndex" + o, type: "USHORT", value: s.sequenceIndex })
        .concat({ name: "lookupListIndex" + o, type: "USHORT", value: s.lookupListIndex });
    });
    var a = new table.Table("chainContextTable", r);
    return a;
  }
  check.assert(false, "lookup type 6 format must be 1, 2 or 3.");
}, "makeLookup6");
function makeGsubTable(i) {
  return new table.Table("GSUB", [
    { name: "version", type: "ULONG", value: 65536 },
    { name: "scripts", type: "TABLE", value: new table.ScriptList(i.scripts) },
    { name: "features", type: "TABLE", value: new table.FeatureList(i.features) },
    { name: "lookups", type: "TABLE", value: new table.LookupList(i.lookups, gsubSubtableMakers) },
  ]);
}
__name(makeGsubTable, "makeGsubTable");
