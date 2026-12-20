function hasAdditionalSprites(value) {
  if (value == null || typeof value != "object") return false;
  let candidate = value;
  return typeof candidate.additionalSpriteCount == "number" && typeof candidate.getAdditionalSprite == "function";
}
__name(hasAdditionalSprites, "hasAdditionalSprites");
