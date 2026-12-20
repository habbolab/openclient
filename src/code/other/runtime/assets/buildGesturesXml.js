function buildGesturesXml(logic) {
  if (logic.gestures == null) return null;
  let gestureLines = logic.gestures
    .map((gesture) => {
      let attributes = joinXmlAttributes([
        ["id", gesture.id],
        ["animationId", gesture.animationId],
      ]);
      return attributes !== "" ? `         <gesture ${attributes} />` : "";
    })
    .filter((line) => line !== "");
  return gestureLines.length === 0
    ? "      <gestures />"
    : `      <gestures>
${gestureLines.join(`
`)}
      </gestures>`;
}
__name(buildGesturesXml, "buildGesturesXml");
