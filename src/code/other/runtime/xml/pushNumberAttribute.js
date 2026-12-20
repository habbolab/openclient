function pushNumberAttribute(parts, name, value, truncate = false) {
  if (!(typeof value != "number" || !Number.isFinite(value))) {
    parts.push(`${name}="${truncate ? Math.trunc(value) : value}"`);
  }
}
__name(pushNumberAttribute, "pushNumberAttribute");
