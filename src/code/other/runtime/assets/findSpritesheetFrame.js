function findSpritesheetFrame(i, e, t, r) {
  let a = stripFileExtension(r);
  let s = [e !== "" ? `${e}_${t}` : "", a !== "" ? `${a}_${t}` : "", t];
  for (let o of s) {
    if (o === "") continue;
    let d = i[o];
    if (d != null) return d;
  }
  return null;
}
__name(findSpritesheetFrame, "findSpritesheetFrame");
