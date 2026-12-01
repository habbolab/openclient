function buildParticleXml(i) {
  let e = [];
  if (i.isEmitter != null) {
    e.push(`is_emitter="${i.isEmitter ? "true" : "false"}"`);
  }
  pushNumberAttribute(e, "lifetime", i.lifeTime, true);
  if (i.fade != null) {
    e.push(`fade="${i.fade ? "true" : "false"}"`);
  }
  let t = (i.frames ?? [])
    .filter((r) => r !== "")
    .map((r) => `                  <frame name="${escapeXmlAttribute(r)}" />`);
  return e.length === 0 && t.length === 0
    ? ""
    : t.length > 0
      ? `               <particle${e.length > 0 ? ` ${e.join(" ")}` : ""}>
${t.join(`
`)}
               </particle>`
      : `               <particle${e.length > 0 ? ` ${e.join(" ")}` : ""} />`;
}
__name(buildParticleXml, "buildParticleXml");
