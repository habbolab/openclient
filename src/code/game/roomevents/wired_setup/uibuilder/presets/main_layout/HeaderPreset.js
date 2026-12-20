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
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(
    name,
    holder,
    buttonMode,
    onApplySnapshot,
    onViewInMenu,
    onViewLogs,
    onOpenApiDocs,
    sourceTypeSelectorParam = null,
  ) {
    this._container = this._presetManager.createLayout("container_view");
    let headerElements = [];
    let topHeaderElement = this.createTopHeaderElement_(name, holder);
    if (sourceTypeSelectorParam != null) {
      this._headerSourceTypeSelector = this._presetManager.createSourceTypeSelector(sourceTypeSelectorParam);
      topHeaderElement = this._presetManager.createSimpleListView(
        false,
        [topHeaderElement, this._headerSourceTypeSelector],
        true,
      );
    }
    headerElements.push(topHeaderElement);
    if (buttonMode === HeaderPreset.BUTTON_MODE_SNAPSHOT) {
      this._button = this._presetManager.createTextualButtonPreset(
        this.loc("wiredfurni.applysnapshot"),
        onApplySnapshot,
      );
    } else {
      if (buttonMode === HeaderPreset.BUTTON_MODE_VARIABLE_MENU) {
        this._button = this._presetManager.createTextualButtonPreset(this.loc("wiredfurni.view_in_menu"), onViewInMenu);
      } else {
        if (buttonMode === HeaderPreset.BUTTON_MODE_VIEW_LOGS) {
          this._button = this._presetManager.createTextualButtonPreset(
            this.loc("wiredfurni.params.write_to_logs.view"),
            onViewLogs,
          );
        } else {
          if (buttonMode === HeaderPreset.BUTTON_MODE_API_DOCS) {
            this._button = this._presetManager.createTextualButtonPreset(
              this.loc("wiredfurni.params.web_api.link"),
              onOpenApiDocs,
            );
          }
        }
      }
    }
    if (this._button != null) {
      this._button = this._button.alignCenter();
      headerElements.push(this._button);
    }
    this._listViewPreset = this._presetManager.createSimpleListView(true, headerElements);
    this._container.addChild(this._listViewPreset.window);
    this._listViewPreset.window.x = this._presetWiredStyle.headerMargin;
    this._listViewPreset.window.y = this._presetWiredStyle.headerMargin;
  }
  createTopHeaderElement_(name, holder) {
    throw new Error("HeaderPreset.createTopHeaderElement must be overridden");
  }
  updateName(name) {
    throw new Error("HeaderPreset.updateName must be overridden");
  }
  set buttonVisible(visible) {
    if (this._button != null && this._button.visible !== visible) {
      this._button.visible = visible;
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
    let bottomMargin =
      this._presetWiredStyle.headerMargin +
      (this._button == null || !this._button.visible
        ? this._presetWiredStyle.headerMargin
        : this._presetWiredStyle.headerBottomMarginWithLink);
    this._listViewPreset.resizeToWidth(width - this._presetWiredStyle.headerMargin * 2);
    this._container.width = width;
    this._container.height = RoomEventsUtil.getLowestPointList(this._listViewPreset.window) + bottomMargin;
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
