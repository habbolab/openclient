function buildParticleXml(particle) {
  let attributes = [];
  if (particle.isEmitter != null) {
    attributes.push(`is_emitter="${particle.isEmitter ? "true" : "false"}"`);
  }
  pushNumberAttribute(attributes, "lifetime", particle.lifeTime, true);
  if (particle.fade != null) {
    attributes.push(`fade="${particle.fade ? "true" : "false"}"`);
  }
  let frameXml = (particle.frames ?? [])
    .filter((frameName) => frameName !== "")
    .map((frameName) => `                  <frame name="${escapeXmlAttribute(frameName)}" />`);
  return attributes.length === 0 && frameXml.length === 0
    ? ""
    : frameXml.length > 0
      ? `               <particle${attributes.length > 0 ? ` ${attributes.join(" ")}` : ""}>
${frameXml.join(`
`)}
               </particle>`
      : `               <particle${attributes.length > 0 ? ` ${attributes.join(" ")}` : ""} />`;
}
__name(buildParticleXml, "buildParticleXml");
