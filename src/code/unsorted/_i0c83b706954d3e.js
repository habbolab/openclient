function _i0c83b706954d3e(i, e, t) {
  for (let r of iterateChildElementsByTag(i, e))
    for (let a of iterateChildElementsByTag(r, "furnitype"))
      addName_(t, a.attribute("classname").toString(), a.child("name").toString());
}
__name(_i0c83b706954d3e, "_i0c83b706954d3e");
