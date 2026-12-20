var FurnitureYoutubeVisualization = class FurnitureYoutubeVisualization extends FurnitureExternalImageVisualization {
  static {
    __name(this, "FurnitureYoutubeVisualization");
  }
  static THUMBNAIL_URL_KEY = "THUMBNAIL_URL";
  getThumbnailURL() {
    let model = this.object?.getModel();
    let stringToStringMap = model?.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA) ?? null;
    let string = model?.getString(RoomObjectVariableEnum.SESSION_URL_PREFIX) ?? "";
    return string.length === 0
      ? null
      : `${string}${stringToStringMap?.getValue(FurnitureYoutubeVisualization.THUMBNAIL_URL_KEY) ?? ""}`;
  }
};
