var AssetButtonRowPreset = class extends WiredUIPreset {
  static {
    __name(this, "AssetButtonRowPreset");
  }
  _container;
  _list;
  _buttons;
  _elements;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e) {
    this._buttons = [];
    this._elements = [];
    for (let t of e) {
      let r = this._presetManager.createAssetButtonPreset(t.assetName, t.tooltip, t.onClick);
      this._buttons.push(r);
      if (t.alignRight) {
        this._elements.push(r.alignRight());
      } else {
        this._elements.push(r);
      }
      if (t.isFollowedBySplitter) {
        let a = r.window.height;
        if (a === 0) throw new Error("AssetButtonRowPreset requires button height to resolve splitter height");
        let s = new VerticalSplitterPreset(this._roomEvents, this._presetManager, this._presetWiredStyle);
        s.setupPreset(a);
        this._elements.push(s);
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
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._list.resizeToWidth(e);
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
