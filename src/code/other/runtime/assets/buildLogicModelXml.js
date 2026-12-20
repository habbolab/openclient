function buildLogicModelXml(model) {
  let lines = [];
  if (model.dimensions != null) {
    let t = [];
    if (model.dimensions.x != null) {
      t.push(`x="${model.dimensions.x}"`);
    }
    if (model.dimensions.y != null) {
      t.push(`y="${model.dimensions.y}"`);
    }
    if (model.dimensions.z != null) {
      t.push(`z="${model.dimensions.z}"`);
    }
    if (model.dimensions.centerZ != null) {
      t.push(`centerZ="${model.dimensions.centerZ}"`);
    }
    lines.push(`      <dimensions ${t.join(" ")} />`);
  }
  if (model.directions != null && model.directions.length > 0) {
    let t = model.directions.map((direction) => `         <direction id="${direction}" />`).join(`
`);
    lines.push(`      <directions>
${t}
      </directions>`);
  }
  return `   <model>
${lines.join(`
`)}
   </model>`;
}
__name(buildLogicModelXml, "buildLogicModelXml");
