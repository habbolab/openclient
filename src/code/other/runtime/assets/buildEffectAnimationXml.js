function buildEffectAnimationXml(effect) {
  let firstAnimationEntry = Object.entries(effect.animations ?? {})[0];
  if (firstAnimationEntry == null) return null;
  let [animationKey, animation] = firstAnimationEntry;
  let attributes = [];
  let name = animation.name ?? animationKey;
  let desc = animation.desc ?? animationKey;
  if (name !== "") {
    attributes.push(`name="${escapeXmlAttribute(name)}"`);
  }
  if (desc !== "") {
    attributes.push(`desc="${escapeXmlAttribute(desc)}"`);
  }
  if (animation.resetOnToggle === true) {
    attributes.push('resetOnToggle="true"');
  }
  let lines = [];
  for (let direction of animation.directions ?? [])
    if (direction.offset != null) {
      lines.push(`   <direction offset="${Math.trunc(direction.offset)}" />`);
    }
  for (let shadow of animation.shadows ?? [])
    if (!(shadow.id == null || shadow.id === "")) {
      lines.push(`   <shadow id="${escapeXmlAttribute(shadow.id)}" />`);
    }
  for (let add of animation.adds ?? []) {
    let addAttributes = joinXmlAttributes([
      ["id", add.id],
      ["align", add.align],
      ["blend", add.blend],
      ["ink", add.ink],
      ["base", add.base],
    ]);
    if (addAttributes !== "") {
      lines.push(`   <add ${addAttributes} />`);
    }
  }
  for (let remove of animation.removes ?? [])
    if (!(remove.id == null || remove.id === "")) {
      lines.push(`   <remove id="${escapeXmlAttribute(remove.id)}" />`);
    }
  for (let sprite of animation.sprites ?? []) {
    let spriteAttributes = joinXmlAttributes([
      ["id", sprite.id],
      ["member", sprite.member],
      ["directions", sprite.directions],
      ["staticY", sprite.staticY],
      ["ink", sprite.ink],
    ]);
    let directionLines = (sprite.directionList ?? [])
      .map((direction) => {
        let directionAttributes = joinXmlAttributes([
          ["id", direction.id],
          ["dx", direction.dx],
          ["dy", direction.dy],
          ["dz", direction.dz],
        ]);
        return directionAttributes !== "" ? `      <direction ${directionAttributes} />` : "";
      })
      .filter((line) => line !== "");
    if (directionLines.length === 0) {
      if (spriteAttributes !== "") {
        lines.push(`   <sprite ${spriteAttributes} />`);
      }
      continue;
    }
    lines.push(`   <sprite ${spriteAttributes}>`);
    lines.push(...directionLines);
    lines.push("   </sprite>");
  }
  for (let frame of animation.frames ?? []) lines.push(buildEffectFrameXml(frame, "   "));
  for (let avatar of animation.avatars ?? []) {
    let avatarAttributes = joinXmlAttributes([
      ["ink", avatar.ink],
      ["foreground", avatar.foreground],
      ["background", avatar.background],
    ]);
    if (avatarAttributes !== "") {
      lines.push(`   <avatar ${avatarAttributes} />`);
    }
  }
  for (let override of animation.overrides ?? []) {
    let overrideAttributes = joinXmlAttributes([
      ["name", override.name],
      ["override", override.override],
    ]);
    let frameLines = (override.frames ?? []).map((frame) => buildEffectFrameXml(frame, "      "));
    if (overrideAttributes !== "") {
      if (frameLines.length === 0) {
        lines.push(`   <override ${overrideAttributes} />`);
        continue;
      }
      lines.push(`   <override ${overrideAttributes}>`);
      lines.push(...frameLines);
      lines.push("   </override>");
    }
  }
  return withXmlDeclaration(`<animation ${attributes.join(" ")}>
${lines.join(`
`)}
</animation>`);
}
__name(buildEffectAnimationXml, "buildEffectAnimationXml");
