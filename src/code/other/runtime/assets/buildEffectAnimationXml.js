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
  for (let c of animation.directions ?? [])
    if (c.offset != null) {
      lines.push(`   <direction offset="${Math.trunc(c.offset)}" />`);
    }
  for (let c of animation.shadows ?? [])
    if (!(c.id == null || c.id === "")) {
      lines.push(`   <shadow id="${escapeXmlAttribute(c.id)}" />`);
    }
  for (let c of animation.adds ?? []) {
    let f = joinXmlAttributes([
      ["id", c.id],
      ["align", c.align],
      ["blend", c.blend],
      ["ink", c.ink],
      ["base", c.base],
    ]);
    if (f !== "") {
      lines.push(`   <add ${f} />`);
    }
  }
  for (let c of animation.removes ?? [])
    if (!(c.id == null || c.id === "")) {
      lines.push(`   <remove id="${escapeXmlAttribute(c.id)}" />`);
    }
  for (let c of animation.sprites ?? []) {
    let f = joinXmlAttributes([
      ["id", c.id],
      ["member", c.member],
      ["directions", c.directions],
      ["staticY", c.staticY],
      ["ink", c.ink],
    ]);
    let l = (c.directionList ?? [])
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
    if (l.length === 0) {
      if (f !== "") {
        lines.push(`   <sprite ${f} />`);
      }
      continue;
    }
    lines.push(`   <sprite ${f}>`);
    lines.push(...l);
    lines.push("   </sprite>");
  }
  for (let c of animation.frames ?? []) lines.push(buildEffectFrameXml(c, "   "));
  for (let c of animation.avatars ?? []) {
    let f = joinXmlAttributes([
      ["ink", c.ink],
      ["foreground", c.foreground],
      ["background", c.background],
    ]);
    if (f !== "") {
      lines.push(`   <avatar ${f} />`);
    }
  }
  for (let c of animation.overrides ?? []) {
    let f = joinXmlAttributes([
      ["name", c.name],
      ["override", c.override],
    ]);
    let l = (c.frames ?? []).map((frame) => buildEffectFrameXml(frame, "      "));
    if (f !== "") {
      if (l.length === 0) {
        lines.push(`   <override ${f} />`);
        continue;
      }
      lines.push(`   <override ${f}>`);
      lines.push(...l);
      lines.push("   </override>");
    }
  }
  return withXmlDeclaration(`<animation ${attributes.join(" ")}>
${lines.join(`
`)}
</animation>`);
}
__name(buildEffectAnimationXml, "buildEffectAnimationXml");
