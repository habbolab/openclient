var HeaderPreset = class HeaderPreset extends WiredUIPreset {
  static {
    __name(this, "HeaderPreset");
  }
  static BUTTON_MODE_NONE = 0;
  static BUTTON_MODE_SNAPSHOT = 1;
  static BUTTON_MODE_VARIABLE_MENU = 2;
  static BUTTON_MODE_VIEW_LOGS = 3;
  static BUTTON_MODE_API_DOCS = 4;
  _container;
  _listViewPreset;
  _button = null;
  _headerSourceTypeSelector = null;
  _width = 0;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r, a, s, o, d, c = null) {
    this._container = this._presetManager.createLayout("container_view");
    let f = [];
    let l = this.createTopHeaderElement_(e, t);
    if (c != null) {
      this._headerSourceTypeSelector = this._presetManager.createSourceTypeSelector(c);
      l = this._presetManager.createSimpleListView(false, [l, this._headerSourceTypeSelector], true);
    }
    f.push(l);
    if (r === HeaderPreset.BUTTON_MODE_SNAPSHOT) {
      this._button = this._presetManager.createTextualButtonPreset(this.loc("wiredfurni.applysnapshot"), a);
    } else {
      if (r === HeaderPreset.BUTTON_MODE_VARIABLE_MENU) {
        this._button = this._presetManager.createTextualButtonPreset(this.loc("wiredfurni.view_in_menu"), s);
      } else {
        if (r === HeaderPreset.BUTTON_MODE_VIEW_LOGS) {
          this._button = this._presetManager.createTextualButtonPreset(
            this.loc("wiredfurni.params.write_to_logs.view"),
            o,
          );
        } else {
          if (r === HeaderPreset.BUTTON_MODE_API_DOCS) {
            this._button = this._presetManager.createTextualButtonPreset(this.loc("wiredfurni.params.web_api.link"), d);
          }
        }
      }
    }
    if (this._button != null) {
      this._button = this._button.alignCenter();
      f.push(this._button);
    }
    this._listViewPreset = this._presetManager.createSimpleListView(true, f);
    this._container.addChild(this._listViewPreset.window);
    this._listViewPreset.window.x = this._presetWiredStyle.headerMargin;
    this._listViewPreset.window.y = this._presetWiredStyle.headerMargin;
  }
  createTopHeaderElement_(e, t) {
    throw new Error("HeaderPreset.createTopHeaderElement must be overridden");
  }
  updateName(e) {
    throw new Error("HeaderPreset.updateName must be overridden");
  }
  set buttonVisible(e) {
    if (this._button != null && this._button.visible !== e) {
      this._button.visible = e;
      this.resizeToWidth(this._width);
    }
  }
  get window() {
    return this._container;
  }
  get headerSourceTypeSelector() {
    return this._headerSourceTypeSelector;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._width = width;
    let t =
      this._presetWiredStyle.headerMargin +
      (this._button == null || !this._button.visible
        ? this._presetWiredStyle.headerMargin
        : this._presetWiredStyle.headerBottomMarginWithLink);
    this._listViewPreset.resizeToWidth(width - this._presetWiredStyle.headerMargin * 2);
    this._container.width = width;
    this._container.height = RoomEventsUtil.getLowestPointList(this._listViewPreset.window) + t;
  }
  get childPresets() {
    return [this._listViewPreset];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._listViewPreset = null;
      this._button = null;
      this._headerSourceTypeSelector = null;
    }
  }
};
