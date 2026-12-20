function buildLogicSoundXml(sound) {
  if (sound == null) return null;
  let attributes = [];
  pushNumberAttribute(attributes, "id", sound.id, true);
  if (sound.noPitch === true) {
    attributes.push('nopitch="true"');
  }
  return attributes.length === 0
    ? null
    : `   <sound>
      <sample ${attributes.join(" ")} />
   </sound>`;
}
__name(buildLogicSoundXml, "buildLogicSoundXml");
