function buildObjectLogicXml(i) {
  if (i.logic == null && (i.logicType == null || i.logicType === "")) return null;
  let e = [];
  let t = i.logic;
  if (t?.model != null) {
    e.push(buildLogicModelXml(t.model));
  }
  if (t?.maskType != null && t.maskType !== "") {
    e.push(`   <mask type="${escapeXmlAttribute(t.maskType)}" />`);
  }
  if (t?.credits != null && t.credits !== "") {
    e.push(`   <credits value="${escapeXmlAttribute(t.credits)}" />`);
  }
  let r = buildLogicSoundXml(t?.soundSample);
  if (r != null) {
    e.push(r);
  }
  if (t?.action != null && (t.action.link != null || t.action.startState != null)) {
    let c = [];
    if (t.action.link != null && t.action.link !== "") {
      c.push(`link="${escapeXmlAttribute(t.action.link)}"`);
    }
    if (t.action.startState != null) {
      c.push(`startState="${t.action.startState}"`);
    }
    e.push(`   <action ${c.join(" ")} />`);
  }
  let a = buildPlanetSystemXml(t?.planetSystems);
  if (a != null) {
    e.push(a);
  }
  let s = buildParticleSystemsXml(t?.particleSystems);
  if (s != null) {
    e.push(s);
  }
  let o = buildCustomVarsXml(t?.customVars);
  if (o != null) {
    e.push(o);
  }
  let d = i.logicType != null && i.logicType !== "" ? ` type="${escapeXmlAttribute(i.logicType)}"` : "";
  return withXmlDeclaration(`<objectData${d}>
${e.join(`
`)}
</objectData>`);
}
__name(buildObjectLogicXml, "buildObjectLogicXml");
