function buildObjectLogicXml(definition) {
  if (definition.logic == null && (definition.logicType == null || definition.logicType === "")) return null;
  let elements = [];
  let logic = definition.logic;
  if (logic?.model != null) {
    elements.push(buildLogicModelXml(logic.model));
  }
  if (logic?.maskType != null && logic.maskType !== "") {
    elements.push(`   <mask type="${escapeXmlAttribute(logic.maskType)}" />`);
  }
  if (logic?.credits != null && logic.credits !== "") {
    elements.push(`   <credits value="${escapeXmlAttribute(logic.credits)}" />`);
  }
  let soundXml = buildLogicSoundXml(logic?.soundSample);
  if (soundXml != null) {
    elements.push(soundXml);
  }
  if (logic?.action != null && (logic.action.link != null || logic.action.startState != null)) {
    let actionAttributes = [];
    if (logic.action.link != null && logic.action.link !== "") {
      actionAttributes.push(`link="${escapeXmlAttribute(logic.action.link)}"`);
    }
    if (logic.action.startState != null) {
      actionAttributes.push(`startState="${logic.action.startState}"`);
    }
    elements.push(`   <action ${actionAttributes.join(" ")} />`);
  }
  let planetSystemXml = buildPlanetSystemXml(logic?.planetSystems);
  if (planetSystemXml != null) {
    elements.push(planetSystemXml);
  }
  let particleSystemsXml = buildParticleSystemsXml(logic?.particleSystems);
  if (particleSystemsXml != null) {
    elements.push(particleSystemsXml);
  }
  let customVarsXml = buildCustomVarsXml(logic?.customVars);
  if (customVarsXml != null) {
    elements.push(customVarsXml);
  }
  let typeAttribute =
    definition.logicType != null && definition.logicType !== ""
      ? ` type="${escapeXmlAttribute(definition.logicType)}"`
      : "";
  return withXmlDeclaration(`<objectData${typeAttribute}>
${elements.join(`
`)}
</objectData>`);
}
__name(buildObjectLogicXml, "buildObjectLogicXml");
