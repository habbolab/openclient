function isSpritesheetAssetData(i) {
  if (i == null || typeof i != "object") return false;
  let e = i;
  return (
    e.assets != null &&
    typeof e.assets == "object" &&
    e.spritesheet?.frames != null &&
    typeof e.spritesheet.frames == "object"
  );
}
__name(isSpritesheetAssetData, "isSpritesheetAssetData");
