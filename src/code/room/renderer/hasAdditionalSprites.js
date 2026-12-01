function hasAdditionalSprites(i) {
  if (i == null || typeof i != "object") return false;
  let e = i;
  return typeof e.additionalSpriteCount == "number" && typeof e.getAdditionalSprite == "function";
}
__name(hasAdditionalSprites, "hasAdditionalSprites");
