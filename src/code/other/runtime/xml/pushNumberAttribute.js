function pushNumberAttribute(i, e, t, r = false) {
  if (!(typeof t != "number" || !Number.isFinite(t))) {
    i.push(`${e}="${r ? Math.trunc(t) : t}"`);
  }
}
__name(pushNumberAttribute, "pushNumberAttribute");
