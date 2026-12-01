function isRenderFilter(i) {
  return typeof i == "object" && i !== null && "apply" in i && typeof i.apply == "function";
}
__name(isRenderFilter, "isRenderFilter");
