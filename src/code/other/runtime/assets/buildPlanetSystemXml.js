function buildPlanetSystemXml(planetSystems) {
  if (planetSystems == null || planetSystems.length === 0) return null;
  let planetXml = planetSystems
    .map((planet) => {
      let attributes = [];
      pushNumberAttribute(attributes, "id", planet.id, true);
      pushStringAttribute(attributes, "name", planet.name);
      pushStringAttribute(attributes, "parent", planet.parent);
      pushNumberAttribute(attributes, "radius", planet.radius);
      pushNumberAttribute(attributes, "arcspeed", planet.arcSpeed);
      pushNumberAttribute(attributes, "arcoffset", planet.arcOffset);
      pushNumberAttribute(attributes, "blend", planet.blend);
      pushNumberAttribute(attributes, "height", planet.height);
      return attributes.length > 0 ? `      <object ${attributes.join(" ")} />` : "";
    })
    .filter((planetXml) => planetXml !== "");
  return planetXml.length === 0
    ? null
    : `   <planetsystem>
${planetXml.join(`
`)}
   </planetsystem>`;
}
__name(buildPlanetSystemXml, "buildPlanetSystemXml");
