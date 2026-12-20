function buildParticleSystemXml(particleSystem) {
  let attributes = [];
  let children = [];
  pushNumberAttribute(attributes, "size", particleSystem.size, true);
  pushNumberAttribute(attributes, "canvas_id", particleSystem.canvasId, true);
  pushNumberAttribute(attributes, "offset_y", particleSystem.offsetY);
  pushNumberAttribute(attributes, "blend", particleSystem.blend);
  pushStringAttribute(attributes, "bgcolor", particleSystem.bgColor);
  let emitterXml = (particleSystem.emitters ?? [])
    .map((emitter) => buildParticleEmitterXml(emitter))
    .filter((emitter) => emitter !== "");
  children.push(...emitterXml);
  return attributes.length === 0 && children.length === 0
    ? ""
    : children.length > 0
      ? `      <particlesystem${attributes.length > 0 ? ` ${attributes.join(" ")}` : ""}>
${children.join(`
`)}
      </particlesystem>`
      : `      <particlesystem${attributes.length > 0 ? ` ${attributes.join(" ")}` : ""} />`;
}
__name(buildParticleSystemXml, "buildParticleSystemXml");
