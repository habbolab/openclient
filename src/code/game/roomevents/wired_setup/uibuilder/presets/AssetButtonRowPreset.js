var AssetButtonRowPreset = class extends WiredUIPreset {
  static {
    __name(this, "AssetButtonRowPreset");
  }
  _container;
  _list;
  _buttons;
  _elements;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(buttonDefinitions) {
    this._buttons = [];
    this._elements = [];
    for (let buttonDefinition of buttonDefinitions) {
      let assetButtonPreset = this._presetManager.createAssetButtonPreset(
        buttonDefinition.assetName,
        buttonDefinition.tooltip,
        buttonDefinition.onClick,
      );
      this._buttons.push(assetButtonPreset);
      if (buttonDefinition.alignRight) {
        this._elements.push(assetButtonPreset.alignRight());
      } else {
        this._elements.push(assetButtonPreset);
      }
      if (buttonDefinition.isFollowedBySplitter) {
        let height = assetButtonPreset.window.height;
        if (height === 0) throw new Error("AssetButtonRowPreset requires button height to resolve splitter height");
        let verticalSplitterPreset = new VerticalSplitterPreset(
          this._roomEvents,
          this._presetManager,
          this._presetWiredStyle,
        );
        verticalSplitterPreset.setupPreset(height);
        this._elements.push(verticalSplitterPreset);
      }
    }
    this._list = this._presetManager.createSimpleListView(false, this._elements);
    this._list.spacing = this._presetWiredStyle.genericHorizontalSpacing;
    this._container = this._presetManager.createLayout("growing_container_view");
    this._container.addChild(this._list.window);
  }
  get buttons() {
    return this._buttons;
  }
  get window() {
    return this._container;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._list.resizeToWidth(width);
    this._container.width = this._list.window.width;
    this._container.height = this._list.window.height;
  }
  get childPresets() {
    return [this._list];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._list = null;
      this._buttons = null;
      this._elements = null;
    }
  }
};
