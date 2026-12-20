function buildEffectAnimationXml(i) {
  let e = Object.entries(i.animations ?? {})[0];
  if (e == null) return null;
  let [t, r] = e;
  let a = [];
  let name = r.name ?? t;
  let desc = r.desc ?? t;
  if (name !== "") {
    a.push(`name="${escapeXmlAttribute(name)}"`);
  }
  if (desc !== "") {
    a.push(`desc="${escapeXmlAttribute(desc)}"`);
  }
  if (r.resetOnToggle === true) {
    a.push('resetOnToggle="true"');
  }
  let d = [];
  for (let c of r.directions ?? [])
    if (c.offset != null) {
      d.push(`   <direction offset="${Math.trunc(c.offset)}" />`);
    }
  for (let c of r.shadows ?? [])
    if (!(c.id == null || c.id === "")) {
      d.push(`   <shadow id="${escapeXmlAttribute(c.id)}" />`);
    }
  for (let c of r.adds ?? []) {
    let f = joinXmlAttributes([
      ["id", c.id],
      ["align", c.align],
      ["blend", c.blend],
      ["ink", c.ink],
      ["base", c.base],
    ]);
    if (f !== "") {
      d.push(`   <add ${f} />`);
    }
  }
  for (let c of r.removes ?? [])
    if (!(c.id == null || c.id === "")) {
      d.push(`   <remove id="${escapeXmlAttribute(c.id)}" />`);
    }
  for (let c of r.sprites ?? []) {
    let f = joinXmlAttributes([
      ["id", c.id],
      ["member", c.member],
      ["directions", c.directions],
      ["staticY", c.staticY],
      ["ink", c.ink],
    ]);
    let l = (c.directionList ?? [])
      .map((b) => {
        let _ = joinXmlAttributes([
          ["id", b.id],
          ["dx", b.dx],
          ["dy", b.dy],
          ["dz", b.dz],
        ]);
        return _ !== "" ? `      <direction ${_} />` : "";
      })
      .filter((b) => b !== "");
    if (l.length === 0) {
      if (f !== "") {
        d.push(`   <sprite ${f} />`);
      }
      continue;
    }
    d.push(`   <sprite ${f}>`);
    d.push(...l);
    d.push("   </sprite>");
  }
  for (let c of r.frames ?? []) d.push(buildEffectFrameXml(c, "   "));
  for (let c of r.avatars ?? []) {
    let f = joinXmlAttributes([
      ["ink", c.ink],
      ["foreground", c.foreground],
      ["background", c.background],
    ]);
    if (f !== "") {
      d.push(`   <avatar ${f} />`);
    }
  }
  for (let c of r.overrides ?? []) {
    let f = joinXmlAttributes([
      ["name", c.name],
      ["override", c.override],
    ]);
    let l = (c.frames ?? []).map((b) => buildEffectFrameXml(b, "      "));
    if (f !== "") {
      if (l.length === 0) {
        d.push(`   <override ${f} />`);
        continue;
      }
      d.push(`   <override ${f}>`);
      d.push(...l);
      d.push("   </override>");
    }
  }
  return withXmlDeclaration(`<animation ${a.join(" ")}>
${d.join(`
`)}
</animation>`);
}
__name(buildEffectAnimationXml, "buildEffectAnimationXml");
