function stripExtension(i) {
  let e = i.lastIndexOf(".");
  return e >= 0 ? i.slice(0, e) : i;
}
__name(stripExtension, "stripExtension");
function appendGeneratedXmlAssets(i, e) {
  let t = [...i];
  let r = new Set();
  for (let a of i) {
    if (hasAnimationsSection(a.content)) {
      let u = buildEffectAnimationXml(a.content);
      if (u != null && claimAssetName("animation", e, r)) {
        t.push({ name: "animation", mimeType: "text/xml", content: u });
      }
    }
    if (!hasAssetsSection(a.content)) continue;
    let s = nonEmptyStringOrNull(a.content.name);
    if (s == null) continue;
    let o = buildObjectIndexXml(s, a.content);
    if (o != null && claimAssetName("index", e, r)) {
      t.push({ name: "index", mimeType: "text/xml", content: o });
    }
    let d = `${s}_assets`;
    let c = buildObjectAssetsXml(s, a.content);
    if (c != null && claimAssetName(d, e, r)) {
      t.push({ name: d, mimeType: "text/xml", content: c });
    }
    let f = `${s}_logic`;
    let l = buildObjectLogicXml(a.content);
    if (l != null && claimAssetName(f, e, r)) {
      t.push({ name: f, mimeType: "text/xml", content: l });
    }
    let b = `${s}_visualization`;
    let _ = buildObjectVisualizationXml(s, a.content);
    if (_ != null && claimAssetName(b, e, r)) {
      t.push({ name: b, mimeType: "text/xml", content: _ });
    }
  }
  return t;
}
__name(appendGeneratedXmlAssets, "appendGeneratedXmlAssets");
