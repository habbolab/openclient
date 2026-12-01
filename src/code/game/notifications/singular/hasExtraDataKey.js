function hasExtraDataKey(i, e) {
  return !Array.isArray(i) && Object.prototype.hasOwnProperty.call(i, e);
}
__name(hasExtraDataKey, "hasExtraDataKey");
