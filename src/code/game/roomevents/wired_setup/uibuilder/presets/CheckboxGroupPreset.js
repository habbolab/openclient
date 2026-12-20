var CheckboxGroupPreset = class extends WiredUIPreset {
  static {
    __name(this, "CheckboxGroupPreset");
  }
  _container;
  _optionPresets;
  _onChange = null;
  _rowLists = null;
  _columns = 0;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(options, onChange, columns = 1) {
    this._container = this._presetManager.createLayout("vertical_list_view");
    this._columns = columns;
    this._onChange = onChange;
    let index = 0;
    let rowList = null;
    if (this._columns > 0) {
      this._rowLists = [];
    }
    this._optionPresets = new HabboMap();
    for (let option of options) {
      if (option.id === -1) {
        option.id = index;
      }
      let isLast = options[options.length - 1] === option;
      let checkboxOption = this._presetManager.createCheckboxOption(option, isLast);
      this._optionPresets.add(option.id, checkboxOption);
      if (columns > 1) {
        if (index % columns === 0) {
          rowList = this._presetManager.createLayout("horizontal_list_view");
          rowList.spacing = this._presetWiredStyle.genericHorizontalSpacing;
          this._rowLists.push(rowList);
          this._container.addListItem(rowList);
        }
        rowList.addListItem(checkboxOption.window);
      } else {
        this._container.addListItem(checkboxOption.window);
      }
      if (onChange != null) {
        checkboxOption.checkbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectionChange);
        checkboxOption.checkbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onSelectionChange);
      }
      index += 1;
    }
  }
  onSelectionChange = __name((...args) => {
    if (this._onChange == null) return;
    let checkboxId = args[0].window.id;
    this._onChange(checkboxId, this.get(checkboxId).selected);
  }, "onSelectionChange");
  get(id) {
    return this._optionPresets.getValue(id);
  }
  get numCheckboxes() {
    return this._optionPresets.length;
  }
  get mask() {
    let mask = 0;
    for (let optionPreset of this._optionPresets.getValues())
      if (optionPreset.selected) {
        mask |= 1 << optionPreset.checkbox.id;
      }
    return mask;
  }
  get isAllSelected() {
    for (let optionPreset of this._optionPresets.getValues())
      if (!optionPreset.selected && !optionPreset.disabled) return false;
    return true;
  }
  set mask(mask) {
    for (let optionPreset of this._optionPresets.getValues()) {
      let selected = (mask & (1 << optionPreset.checkbox.id)) !== 0;
      RoomEventsUtil.select(optionPreset.checkbox, selected);
    }
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
    let columnWidth = Math.trunc(
      (width - (this._columns - 1) * this._presetWiredStyle.genericHorizontalSpacing) / this._columns,
    );
    let index = 0;
    for (let optionPreset of this._optionPresets.getValues()) {
      optionPreset.resizeToWidth(columnWidth);
      if (this._columns > 1) {
        let rowList = this._rowLists[Math.trunc(index / this._columns)];
        if (optionPreset.window.height > rowList.height) {
          rowList.height = optionPreset.window.height;
        }
      }
      index += 1;
    }
  }
  get window() {
    return this._container;
  }
  get childPresets() {
    return this._optionPresets.getValues();
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._optionPresets = null;
      this._onChange = null;
      this._rowLists = null;
    }
  }
};
