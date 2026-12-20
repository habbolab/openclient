function hasAnimationsSection(data) {
  return data != null && typeof data == "object" && "animations" in data && typeof data.animations == "object";
}
__name(hasAnimationsSection, "hasAnimationsSection");
