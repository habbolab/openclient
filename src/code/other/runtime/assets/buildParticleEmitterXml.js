function buildParticleEmitterXml(emitter) {
  let attributes = [];
  let children = [];
  pushNumberAttribute(attributes, "id", emitter.id, true);
  pushStringAttribute(attributes, "name", emitter.name);
  pushNumberAttribute(attributes, "sprite_id", emitter.spriteId, true);
  pushNumberAttribute(attributes, "max_num_particles", emitter.maxNumParticles, true);
  pushNumberAttribute(attributes, "particles_per_frame", emitter.particlesPerFrame, true);
  pushNumberAttribute(attributes, "burst_pulse", emitter.burstPulse, true);
  pushNumberAttribute(attributes, "fuse_time", emitter.fuseTime, true);
  let simulationXml = buildParticleSimulationXml(emitter.simulation);
  if (simulationXml !== "") {
    children.push(simulationXml);
  }
  let particlesXml = buildParticlesXml(emitter.particles);
  if (particlesXml !== "") {
    children.push(particlesXml);
  }
  return attributes.length === 0 && children.length === 0
    ? ""
    : children.length > 0
      ? `         <emitter${attributes.length > 0 ? ` ${attributes.join(" ")}` : ""}>
${children.join(`
`)}
         </emitter>`
      : `         <emitter${attributes.length > 0 ? ` ${attributes.join(" ")}` : ""} />`;
}
__name(buildParticleEmitterXml, "buildParticleEmitterXml");
