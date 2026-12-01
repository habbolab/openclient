function joinXmlAttributes(i) {
  let e = [];
  for (let [t, r] of i)
    if (r != null) {
      if (typeof r == "string") {
        if (r === "") continue;
        e.push(`${t}="${escapeXmlAttribute(r)}"`);
        continue;
      }
      if (typeof r == "boolean") {
        e.push(`${t}="${r ? 1 : 0}"`);
        continue;
      }
      e.push(`${t}="${Math.trunc(r)}"`);
    }
  return e.join(" ");
}
__name(joinXmlAttributes, "joinXmlAttributes");
