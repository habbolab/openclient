var RarityItemPreviewOverlayWidget = class RarityItemPreviewOverlayWidget {
  constructor(widgetWindow, windowManager) {
    this._widgetWindow = widgetWindow;
    this._windowManager = windowManager;
    let content = this._windowManager?.assets.getAssetByName("rarity_item_overlay_preview_xml")?.content;
    this._widgetRoot =
      content != null && this._windowManager != null ? this._windowManager.buildFromXML(content) : null;
    this._levelText = this._widgetRoot?.findChildByName("level");
    if (this._widgetWindow != null) {
      this._widgetWindow.rootWindow = this._widgetRoot ?? null;
    }
  }
  static {
    __name(this, "RarityItemPreviewOverlayWidget");
  }
  static TYPE = "rarity_item_overlay_preview";
  static RARITY_LEVEL_KEY = `${RarityItemPreviewOverlayWidget.TYPE}:level`;
  static RARITY_LEVEL_DEFAULT = new PropertyStruct(
    RarityItemPreviewOverlayWidget.RARITY_LEVEL_KEY,
    0,
    PropertyStruct.INT,
  );
  _rarityLevel = 0;
  _disposed = false;
  _widgetRoot = null;
  _levelText = null;
  set rarityLevel(rarityLevel) {
    this._rarityLevel = rarityLevel;
    if (this._levelText != null) {
      this._levelText.caption = String(rarityLevel);
    }
  }
  get rarityLevel() {
    return this._rarityLevel;
  }
  get properties() {
    let propertyList = [];
    if (!this._disposed) {
      propertyList.push(RarityItemPreviewOverlayWidget.RARITY_LEVEL_DEFAULT.withValue(this.rarityLevel));
    }
    return propertyList;
  }
  set properties(properties) {
    for (let property of properties)
      if (property.key === RarityItemPreviewOverlayWidget.RARITY_LEVEL_KEY) {
        this.rarityLevel = Number(property.value);
      }
  }
  dispose() {
    if (!this._disposed) {
      this._widgetRoot?.dispose();
      this._widgetRoot = null;
      this._levelText = null;
      if (this._widgetWindow != null) {
        this._widgetWindow.rootWindow = null;
        this._widgetWindow = null;
      }
      this._windowManager = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get iterator() {
    return EmptyIterator.INSTANCE;
  }
};
