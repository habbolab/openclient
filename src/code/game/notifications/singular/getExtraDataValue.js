function getExtraDataValue(extraData, key, index) {
  return Array.isArray(extraData) ? (index == null ? void 0 : extraData[index]) : extraData[key];
}
__name(getExtraDataValue, "getExtraDataValue_");
