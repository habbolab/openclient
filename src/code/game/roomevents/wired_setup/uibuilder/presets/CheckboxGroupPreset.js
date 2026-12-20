var CheckboxGroupPreset = class extends WiredUIPreset {
  static {
    __name(this, "CheckboxGroupPreset");
  }
  _container;
  _optionPresets;
  _onChange = null;
  _rowLists = null;
  _columns = 0;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, onChange, columns = 1) {
    this._container = this._presetManager.createLayout("vertical_list_view");
    this._columns = columns;
    this._onChange = onChange;
    let a = 0;
    let s = null;
    if (this._columns > 0) {
      this._rowLists = [];
    }
    this._optionPresets = new HabboMap();
    for (let o of e) {
      if (o.id === -1) {
        o.id = a;
      }
      let d = e[e.length - 1] === o;
      let checkboxOption = this._presetManager.createCheckboxOption(o, d);
      this._optionPresets.add(o.id, checkboxOption);
      if (columns > 1) {
        if (a % columns === 0) {
          s = this._presetManager.createLayout("horizontal_list_view");
          s.spacing = this._presetWiredStyle.genericHorizontalSpacing;
          this._rowLists.push(s);
          this._container.addListItem(s);
        }
        s.addListItem(checkboxOption.window);
      } else {
        this._container.addListItem(checkboxOption.window);
      }
      if (onChange != null) {
        checkboxOption.checkbox.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectionChange);
        checkboxOption.checkbox.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onSelectionChange);
      }
      a += 1;
    }
  }
  onSelectionChange = __name((...e) => {
    if (this._onChange == null) return;
    let r = e[0].window.id;
    this._onChange(r, this.get(r).selected);
  }, "onSelectionChange");
  get(e) {
    return this._optionPresets.getValue(e);
  }
  get numCheckboxes() {
    return this._optionPresets.length;
  }
  get mask() {
    let e = 0;
    for (let t of this._optionPresets.getValues())
      if (t.selected) {
        e |= 1 << t.checkbox.id;
      }
    return e;
  }
  get isAllSelected() {
    for (let e of this._optionPresets.getValues()) if (!e.selected && !e.disabled) return false;
    return true;
  }
  set mask(e) {
    for (let t of this._optionPresets.getValues()) {
      let r = (e & (1 << t.checkbox.id)) !== 0;
      RoomEventsUtil.select(t.checkbox, r);
    }
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._container.width = e;
    let t = Math.trunc((e - (this._columns - 1) * this._presetWiredStyle.genericHorizontalSpacing) / this._columns);
    let r = 0;
    for (let a of this._optionPresets.getValues()) {
      a.resizeToWidth(t);
      if (this._columns > 1) {
        let s = this._rowLists[Math.trunc(r / this._columns)];
        if (a.window.height > s.height) {
          s.height = a.window.height;
        }
      }
      r += 1;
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
