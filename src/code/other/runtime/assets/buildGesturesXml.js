function buildGesturesXml(i) {
  if (i.gestures == null) return null;
  let e = i.gestures
    .map((t) => {
      let r = joinXmlAttributes([
        ["id", t.id],
        ["animationId", t.animationId],
      ]);
      return r !== "" ? `         <gesture ${r} />` : "";
    })
    .filter((t) => t !== "");
  return e.length === 0
    ? "      <gestures />"
    : `      <gestures>
${e.join(`
`)}
      </gestures>`;
}
__name(buildGesturesXml, "buildGesturesXml");
