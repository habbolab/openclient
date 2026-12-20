function isFormValidationSource(source) {
  return (
    "validationError" in source &&
    "validationActive" in source &&
    "hideDetachedWindows" in source &&
    typeof source.hideDetachedWindows == "function"
  );
}
__name(isFormValidationSource, "isFormValidationSource");
