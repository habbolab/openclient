var DropdownPreset = class extends WiredUIPreset {
  static {
    __name(this, "DropdownPreset");
  }
  _container;
  _controller;
  _staticWidth = -1;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(params) {
    this._container = this._presetWiredStyle.createDropdown();
    this._container.caption = params.caption;
    this._staticWidth = params.staticWidth;
    if (this._staticWidth >= 0) {
      this._container.width = this._staticWidth;
    }
    this._controller = new ExpandableDropdown(this._container, params.showMoreLocalization, params.onChangeCallback);
    this._controller.init(params.options ?? [], -1);
  }
  get selectedId() {
    return this._controller.selectedOptionId;
  }
  get selected() {
    return this._controller.selectedOption;
  }
  set selectedId(id) {
    this._controller.selectedOptionId = id;
  }
  reinit(options, selectedId) {
    this._controller.init(options, selectedId);
  }
  reset() {
    this.reinit([], -1);
  }
  get dropdownOptions() {
    return this._controller.dropdownOptions;
  }
  requestOpen() {
    this._container.openMenu();
  }
  get window() {
    return this._container;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = this._staticWidth >= 0 ? this._staticWidth : width;
  }
  hasStaticWidth() {
    return this._staticWidth >= 0;
  }
  get staticWidth() {
    if (this._staticWidth >= 0) return this._staticWidth;
    throw new Error("Dropdown with dynamic width has no static width");
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._controller.dispose();
      this._controller = null;
    }
  }
};
