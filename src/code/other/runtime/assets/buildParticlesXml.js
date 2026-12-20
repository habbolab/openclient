function buildParticlesXml(particles) {
  if (particles == null || particles.length === 0) return "";
  let particleXml = particles.map((particle) => buildParticleXml(particle)).filter((particle) => particle !== "");
  return particleXml.length === 0
    ? ""
    : `            <particles>
${particleXml.join(`
`)}
            </particles>`;
}
__name(buildParticlesXml, "buildParticlesXml");
