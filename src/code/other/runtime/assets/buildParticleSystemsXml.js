function buildParticleSystemsXml(particleSystems) {
  if (particleSystems == null || particleSystems.length === 0) return null;
  let systemXml = particleSystems
    .map((particleSystem) => buildParticleSystemXml(particleSystem))
    .filter((particleSystem) => particleSystem !== "");
  return systemXml.length === 0
    ? null
    : `   <particlesystems>
${systemXml.join(`
`)}
   </particlesystems>`;
}
__name(buildParticleSystemsXml, "buildParticleSystemsXml");
