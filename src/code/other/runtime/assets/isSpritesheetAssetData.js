function isSpritesheetAssetData(value) {
  if (value == null || typeof value != "object") return false;
  let data = value;
  return (
    data.assets != null &&
    typeof data.assets == "object" &&
    data.spritesheet?.frames != null &&
    typeof data.spritesheet.frames == "object"
  );
}
__name(isSpritesheetAssetData, "isSpritesheetAssetData");
