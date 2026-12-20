function getParticleSyncKey(properties) {
  let parts = [];
  for (let propertyName in properties) {
    let property = properties[propertyName];
    parts.push(propertyName, property.code, property.dynamic ? "d" : "s");
  }
  return parts.join("_");
}
__name(getParticleSyncKey, "getParticleSyncKey");
initGetAttributeInfoFromFormat();
