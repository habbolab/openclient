function buildPosturesXml(visualization) {
  let defaultPosture = visualization.postures?.defaultPosture ?? visualization.defaultPosture;
  if (visualization.postures == null && defaultPosture == null) return null;
  let postureLines = (visualization.postures?.postures ?? [])
    .map((posture) => {
      let attributes = joinXmlAttributes([
        ["id", posture.id],
        ["animationId", posture.animationId],
      ]);
      return attributes !== "" ? `         <posture ${attributes} />` : "";
    })
    .filter((line) => line !== "");
  let defaultPostureAttributes = joinXmlAttributes([["defaultPosture", defaultPosture]]);
  return postureLines.length === 0
    ? defaultPostureAttributes !== ""
      ? `      <postures ${defaultPostureAttributes} />`
      : "      <postures />"
    : defaultPostureAttributes !== ""
      ? `      <postures ${defaultPostureAttributes}>
${postureLines.join(`
`)}
      </postures>`
      : `      <postures>
${postureLines.join(`
`)}
      </postures>`;
}
__name(buildPosturesXml, "buildPosturesXml");
