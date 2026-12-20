function buildPosturesXml(i) {
  let defaultPosture = i.postures?.defaultPosture ?? i.defaultPosture;
  if (i.postures == null && defaultPosture == null) return null;
  let t = (i.postures?.postures ?? [])
    .map((a) => {
      let s = joinXmlAttributes([
        ["id", a.id],
        ["animationId", a.animationId],
      ]);
      return s !== "" ? `         <posture ${s} />` : "";
    })
    .filter((a) => a !== "");
  let r = joinXmlAttributes([["defaultPosture", defaultPosture]]);
  return t.length === 0
    ? r !== ""
      ? `      <postures ${r} />`
      : "      <postures />"
    : r !== ""
      ? `      <postures ${r}>
${t.join(`
`)}
      </postures>`
      : `      <postures>
${t.join(`
`)}
      </postures>`;
}
__name(buildPosturesXml, "buildPosturesXml");
