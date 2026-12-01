function buildParticleSystemsXml(i) {
  if (i == null || i.length === 0) return null;
  let e = i.map((t) => buildParticleSystemXml(t)).filter((t) => t !== "");
  return e.length === 0
    ? null
    : `   <particlesystems>
${e.join(`
`)}
   </particlesystems>`;
}
__name(buildParticleSystemsXml, "buildParticleSystemsXml");
