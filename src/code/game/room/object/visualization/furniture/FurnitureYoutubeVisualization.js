var FurnitureYoutubeVisualization = class FurnitureYoutubeVisualization extends FurnitureExternalImageVisualization {
  static {
    __name(this, "FurnitureYoutubeVisualization");
  }
  static THUMBNAIL_URL_KEY = "THUMBNAIL_URL";
  getThumbnailURL() {
    let e = this.object?.getModel();
    let t = e?.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA) ?? null;
    let r = e?.getString(RoomObjectVariableEnum.SESSION_URL_PREFIX) ?? "";
    return r.length === 0 ? null : `${r}${t?.getValue(FurnitureYoutubeVisualization.THUMBNAIL_URL_KEY) ?? ""}`;
  }
};
