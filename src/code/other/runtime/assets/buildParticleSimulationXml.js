function buildParticleSimulationXml(simulation) {
  if (simulation == null) return "";
  let attributes = [];
  pushNumberAttribute(attributes, "force", simulation.force);
  pushNumberAttribute(attributes, "direction", simulation.direction);
  pushNumberAttribute(attributes, "gravity", simulation.gravity);
  pushNumberAttribute(attributes, "airfriction", simulation.airFriction);
  pushStringAttribute(attributes, "shape", simulation.shape);
  pushNumberAttribute(attributes, "energy", simulation.energy);
  return attributes.length > 0 ? `            <simulation ${attributes.join(" ")} />` : "";
}
__name(buildParticleSimulationXml, "buildParticleSimulationXml");
