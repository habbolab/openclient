function isRenderFilter(value) {
  return typeof value == "object" && value !== null && "apply" in value && typeof value.apply == "function";
}
__name(isRenderFilter, "isRenderFilter");
