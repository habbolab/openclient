function buildParticleSimulationXml(i) {
  if (i == null) return "";
  let e = [];
  pushNumberAttribute(e, "force", i.force);
  pushNumberAttribute(e, "direction", i.direction);
  pushNumberAttribute(e, "gravity", i.gravity);
  pushNumberAttribute(e, "airfriction", i.airFriction);
  pushStringAttribute(e, "shape", i.shape);
  pushNumberAttribute(e, "energy", i.energy);
  return e.length > 0 ? `            <simulation ${e.join(" ")} />` : "";
}
__name(buildParticleSimulationXml, "buildParticleSimulationXml");
