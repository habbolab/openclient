function buildParticleSystemXml(i) {
  let e = [];
  let t = [];
  pushNumberAttribute(e, "size", i.size, true);
  pushNumberAttribute(e, "canvas_id", i.canvasId, true);
  pushNumberAttribute(e, "offset_y", i.offsetY);
  pushNumberAttribute(e, "blend", i.blend);
  pushStringAttribute(e, "bgcolor", i.bgColor);
  let r = (i.emitters ?? []).map((a) => buildParticleEmitterXml(a)).filter((a) => a !== "");
  t.push(...r);
  return e.length === 0 && t.length === 0
    ? ""
    : t.length > 0
      ? `      <particlesystem${e.length > 0 ? ` ${e.join(" ")}` : ""}>
${t.join(`
`)}
      </particlesystem>`
      : `      <particlesystem${e.length > 0 ? ` ${e.join(" ")}` : ""} />`;
}
__name(buildParticleSystemXml, "buildParticleSystemXml");
