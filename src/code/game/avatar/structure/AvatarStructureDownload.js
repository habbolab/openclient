var AvatarStructureDownload = class AvatarStructureDownload extends EventDispatcherWrapper {
  static {
    __name(this, "AvatarStructureDownload");
  }
  static STRUCTURE_DONE = "AVATAR_STRUCTURE_DONE";
  _structureData;
  constructor(assetLibraryCollection, url, structureData) {
    super();
    this._structureData = structureData;
    let assetFromFile = assetLibraryCollection.loadAssetFromFile(url, new URLRequest(url), "text/plain");
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onDataComplete);
    assetFromFile.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onDataFailed);
  }
  onDataComplete = __name((event) => {
    let target = event.target;
    if (target?.assetLoader == null) return;
    let xml = null;
    try {
      let content = target.assetLoader.content;
      if (content == null || content.length === 0) {
        Core.error(
          `Could not load avatar structure, got empty data from URL ${target.assetLoader.url} data length = ${content?.length ?? 0}.`,
          false,
          Core.ERROR_CATEGORY_DOWNLOAD_CONFIGURATION,
        );
      }
      xml = parseFigureData(content ?? "");
    } catch (error) {
      console.error("[AvatarStructureDownload] Error:", error);
      return;
    }
    if (xml == null || xml.tagName === "parsererror") {
      console.error("[AvatarStructureDownload] XML error:", target.assetLoader.url);
      return;
    }
    this._structureData.appendXML(xmlFactory(xml));
    this.dispatchEvent(new FlashEvent(AvatarStructureDownload.STRUCTURE_DONE));
  }, "onDataComplete");
  onDataFailed = __name((event) => {
    let url = event.target?.assetLoader?.url ?? "";
    HabboWebTools.logEventLog(`figurepartlist download error ${url}`);
    Core.error(
      `Could not load avatar structure. Failed to get data from URL ${url}`,
      true,
      Core.ERROR_CATEGORY_DOWNLOAD_CONFIGURATION,
    );
  }, "onDataFailed");
};
