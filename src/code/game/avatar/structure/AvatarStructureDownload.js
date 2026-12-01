var AvatarStructureDownload = class AvatarStructureDownload extends EventDispatcherWrapper {
  static {
    __name(this, "AvatarStructureDownload");
  }
  static STRUCTURE_DONE = "AVATAR_STRUCTURE_DONE";
  _structureData;
  constructor(e, t, r) {
    super();
    this._structureData = r;
    let a = e.loadAssetFromFile(t, new URLRequest(t), "text/plain");
    a.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_COMPLETE, this.onDataComplete);
    a.addEventListener(AssetLoaderEvent.ASSET_LOADER_EVENT_ERROR, this.onDataFailed);
  }
  onDataComplete = __name((e) => {
    let t = e.target;
    if (t?.assetLoader == null) return;
    let r = null;
    try {
      let a = t.assetLoader.content;
      if (a == null || a.length === 0) {
        Core.error(
          `Could not load avatar structure, got empty data from URL ${t.assetLoader.url} data length = ${a?.length ?? 0}.`,
          false,
          Core.ERROR_CATEGORY_DOWNLOAD_CONFIGURATION,
        );
      }
      r = parseFigureData(a ?? "");
    } catch (a) {
      console.error("[AvatarStructureDownload] Error:", a);
      return;
    }
    if (r == null || r.tagName === "parsererror") {
      console.error("[AvatarStructureDownload] XML error:", t.assetLoader.url);
      return;
    }
    this._structureData.appendXML(xmlFactory(r));
    this.dispatchEvent(new FlashEvent(AvatarStructureDownload.STRUCTURE_DONE));
  }, "onDataComplete");
  onDataFailed = __name((e) => {
    let r = e.target?.assetLoader?.url ?? "";
    HabboWebTools.logEventLog(`figurepartlist download error ${r}`);
    Core.error(
      `Could not load avatar structure. Failed to get data from URL ${r}`,
      true,
      Core.ERROR_CATEGORY_DOWNLOAD_CONFIGURATION,
    );
  }, "onDataFailed");
};
