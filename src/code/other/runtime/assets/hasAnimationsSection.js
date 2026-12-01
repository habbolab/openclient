function hasAnimationsSection(i) {
  return i != null && typeof i == "object" && "animations" in i && typeof i.animations == "object";
}
__name(hasAnimationsSection, "hasAnimationsSection");
