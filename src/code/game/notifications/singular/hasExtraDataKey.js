function hasExtraDataKey(extraData, key) {
  return !Array.isArray(extraData) && Object.prototype.hasOwnProperty.call(extraData, key);
}
__name(hasExtraDataKey, "hasExtraDataKey");
