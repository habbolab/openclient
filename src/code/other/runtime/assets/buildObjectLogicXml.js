function buildObjectLogicXml(i) {
  if (i.logic == null && (i.logicType == null || i.logicType === "")) return null;
  let e = [];
  let logic = i.logic;
  if (logic?.model != null) {
    e.push(buildLogicModelXml(logic.model));
  }
  if (logic?.maskType != null && logic.maskType !== "") {
    e.push(`   <mask type="${escapeXmlAttribute(logic.maskType)}" />`);
  }
  if (logic?.credits != null && logic.credits !== "") {
    e.push(`   <credits value="${escapeXmlAttribute(logic.credits)}" />`);
  }
  let r = buildLogicSoundXml(logic?.soundSample);
  if (r != null) {
    e.push(r);
  }
  if (logic?.action != null && (logic.action.link != null || logic.action.startState != null)) {
    let c = [];
    if (logic.action.link != null && logic.action.link !== "") {
      c.push(`link="${escapeXmlAttribute(logic.action.link)}"`);
    }
    if (logic.action.startState != null) {
      c.push(`startState="${logic.action.startState}"`);
    }
    e.push(`   <action ${c.join(" ")} />`);
  }
  let a = buildPlanetSystemXml(logic?.planetSystems);
  if (a != null) {
    e.push(a);
  }
  let s = buildParticleSystemsXml(logic?.particleSystems);
  if (s != null) {
    e.push(s);
  }
  let o = buildCustomVarsXml(logic?.customVars);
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
