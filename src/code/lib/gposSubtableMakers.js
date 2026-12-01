var gposSubtableMakers = new Array(10);
function makeGposTable(i) {
  return new table.Table("GPOS", [
    { name: "version", type: "ULONG", value: 65536 },
    { name: "scripts", type: "TABLE", value: new table.ScriptList(i.scripts) },
    { name: "features", type: "TABLE", value: new table.FeatureList(i.features) },
    { name: "lookups", type: "TABLE", value: new table.LookupList(i.lookups, gposSubtableMakers) },
  ]);
}
__name(makeGposTable, "makeGposTable");
