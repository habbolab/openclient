function buildPlanetSystemXml(i) {
  if (i == null || i.length === 0) return null;
  let e = i
    .map((t) => {
      let r = [];
      pushNumberAttribute(r, "id", t.id, true);
      pushStringAttribute(r, "name", t.name);
      pushStringAttribute(r, "parent", t.parent);
      pushNumberAttribute(r, "radius", t.radius);
      pushNumberAttribute(r, "arcspeed", t.arcSpeed);
      pushNumberAttribute(r, "arcoffset", t.arcOffset);
      pushNumberAttribute(r, "blend", t.blend);
      pushNumberAttribute(r, "height", t.height);
      return r.length > 0 ? `      <object ${r.join(" ")} />` : "";
    })
    .filter((t) => t !== "");
  return e.length === 0
    ? null
    : `   <planetsystem>
${e.join(`
`)}
   </planetsystem>`;
}
__name(buildPlanetSystemXml, "buildPlanetSystemXml");
