var DropdownPreset = class extends WiredUIPreset {
  static {
    __name(this, "DropdownPreset");
  }
  _container;
  _controller;
  _staticWidth = -1;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e) {
    this._container = this._presetWiredStyle.createDropdown();
    this._container.caption = e.caption;
    this._staticWidth = e.staticWidth;
    if (this._staticWidth >= 0) {
      this._container.width = this._staticWidth;
    }
    this._controller = new ExpandableDropdown(this._container, e.showMoreLocalization, e.onChangeCallback);
    this._controller.init(e.options ?? [], -1);
  }
  get selectedId() {
    return this._controller.selectedOptionId;
  }
  get selected() {
    return this._controller.selectedOption;
  }
  set selectedId(e) {
    this._controller.selectedOptionId = e;
  }
  reinit(e, t) {
    this._controller.init(e, t);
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
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._container.width = this._staticWidth >= 0 ? this._staticWidth : e;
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
