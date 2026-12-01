function isFormValidationSource(i) {
  return (
    "validationError" in i &&
    "validationActive" in i &&
    "hideDetachedWindows" in i &&
    typeof i.hideDetachedWindows == "function"
  );
}
__name(isFormValidationSource, "isFormValidationSource");
