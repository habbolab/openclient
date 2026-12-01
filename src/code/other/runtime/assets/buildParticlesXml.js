function buildParticlesXml(i) {
  if (i == null || i.length === 0) return "";
  let e = i.map((t) => buildParticleXml(t)).filter((t) => t !== "");
  return e.length === 0
    ? ""
    : `            <particles>
${e.join(`
`)}
            </particles>`;
}
__name(buildParticlesXml, "buildParticlesXml");
