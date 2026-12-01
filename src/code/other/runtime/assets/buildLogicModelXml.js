function buildLogicModelXml(i) {
  let e = [];
  if (i.dimensions != null) {
    let t = [];
    if (i.dimensions.x != null) {
      t.push(`x="${i.dimensions.x}"`);
    }
    if (i.dimensions.y != null) {
      t.push(`y="${i.dimensions.y}"`);
    }
    if (i.dimensions.z != null) {
      t.push(`z="${i.dimensions.z}"`);
    }
    if (i.dimensions.centerZ != null) {
      t.push(`centerZ="${i.dimensions.centerZ}"`);
    }
    e.push(`      <dimensions ${t.join(" ")} />`);
  }
  if (i.directions != null && i.directions.length > 0) {
    let t = i.directions.map((r) => `         <direction id="${r}" />`).join(`
`);
    e.push(`      <directions>
${t}
      </directions>`);
  }
  return `   <model>
${e.join(`
`)}
   </model>`;
}
__name(buildLogicModelXml, "buildLogicModelXml");
