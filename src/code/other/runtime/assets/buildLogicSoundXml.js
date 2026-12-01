function buildLogicSoundXml(i) {
  if (i == null) return null;
  let e = [];
  pushNumberAttribute(e, "id", i.id, true);
  if (i.noPitch === true) {
    e.push('nopitch="true"');
  }
  return e.length === 0
    ? null
    : `   <sound>
      <sample ${e.join(" ")} />
   </sound>`;
}
__name(buildLogicSoundXml, "buildLogicSoundXml");
