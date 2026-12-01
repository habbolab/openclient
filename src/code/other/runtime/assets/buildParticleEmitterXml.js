function buildParticleEmitterXml(i) {
  let e = [];
  let t = [];
  pushNumberAttribute(e, "id", i.id, true);
  pushStringAttribute(e, "name", i.name);
  pushNumberAttribute(e, "sprite_id", i.spriteId, true);
  pushNumberAttribute(e, "max_num_particles", i.maxNumParticles, true);
  pushNumberAttribute(e, "particles_per_frame", i.particlesPerFrame, true);
  pushNumberAttribute(e, "burst_pulse", i.burstPulse, true);
  pushNumberAttribute(e, "fuse_time", i.fuseTime, true);
  let r = buildParticleSimulationXml(i.simulation);
  if (r !== "") {
    t.push(r);
  }
  let a = buildParticlesXml(i.particles);
  if (a !== "") {
    t.push(a);
  }
  return e.length === 0 && t.length === 0
    ? ""
    : t.length > 0
      ? `         <emitter${e.length > 0 ? ` ${e.join(" ")}` : ""}>
${t.join(`
`)}
         </emitter>`
      : `         <emitter${e.length > 0 ? ` ${e.join(" ")}` : ""} />`;
}
__name(buildParticleEmitterXml, "buildParticleEmitterXml");
