function buildLogicModelXml(model) {
  let lines = [];
  if (model.dimensions != null) {
    let dimensionAttributes = [];
    if (model.dimensions.x != null) {
      dimensionAttributes.push(`x="${model.dimensions.x}"`);
    }
    if (model.dimensions.y != null) {
      dimensionAttributes.push(`y="${model.dimensions.y}"`);
    }
    if (model.dimensions.z != null) {
      dimensionAttributes.push(`z="${model.dimensions.z}"`);
    }
    if (model.dimensions.centerZ != null) {
      dimensionAttributes.push(`centerZ="${model.dimensions.centerZ}"`);
    }
    lines.push(`      <dimensions ${dimensionAttributes.join(" ")} />`);
  }
  if (model.directions != null && model.directions.length > 0) {
    let directionLines = model.directions.map((direction) => `         <direction id="${direction}" />`).join(`
`);
    lines.push(`      <directions>
${directionLines}
      </directions>`);
  }
  return `   <model>
${lines.join(`
`)}
   </model>`;
}
__name(buildLogicModelXml, "buildLogicModelXml");
