var RadioGroupPreset = class extends WiredUIPreset {
  static {
    __name(this, "RadioGroupPreset");
  }
  _container;
  _radioButtons;
  _onChange = null;
  _rowLists = null;
  _columns = 0;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, onChange, columns = 1) {
    this._container = this._presetManager.createLayout("radio_group_view");
    this._columns = columns;
    let a = null;
    if (this._columns > 0) {
      this._rowLists = [];
    }
    this._radioButtons = [];
    let s = -1;
    let o = 0;
    for (let d of e) {
      let c = e[e.length - 1] === d;
      let radioButton = this._presetManager.createRadioButton(d, c);
      this._radioButtons.push(radioButton);
      if (columns > 1) {
        if (o === 0) {
          a = this._presetManager.createLayout("horizontal_list_view");
          a.spacing = this._presetWiredStyle.genericHorizontalSpacing;
          this._rowLists.push(a);
          this.itemList.addListItem(a);
          s += 1;
        }
        a.addListItem(radioButton.window);
        radioButton.layoutRowIndex = s;
        radioButton.layoutColumnIndex = o;
        radioButton.spanRemainingWidth = d.newLine;
        if (d.newLine || o === columns - 1) {
          o = 0;
        } else {
          o += 1;
        }
      } else {
        this.itemList.addListItem(radioButton.window);
      }
      if (onChange != null) {
        radioButton.radioButton.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectionChange);
      }
    }
    this.selected = 0;
    this._onChange = onChange;
  }
  onSelectionChange = __name((...e) => {
    this._onChange?.(this.selected);
  }, "onSelectionChange");
  get selected() {
    return this._container.getSelected().id;
  }
  set selected(e) {
    let childByName = this._container.findChildByName(RadioButtonPreset.OPTION_PREFIX + e);
    if (childByName != null) {
      this._container.setSelected(childByName);
    }
  }
  setOptionDisabled(e, t) {
    this._radioButtons[e].disabled = t;
  }
  get(e) {
    return this._radioButtons[e];
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._container.width = e;
    this.itemList.width = e;
    let t = Math.trunc((e - (this._columns - 1) * this._presetWiredStyle.genericHorizontalSpacing) / this._columns);
    if (this._columns > 1)
      for (let r of this._rowLists) {
        r.height = 0;
        r.width = e;
      }
    for (let r of this._radioButtons) {
      let a = t;
      if (this._columns > 1 && r.spanRemainingWidth) {
        let s = r.layoutColumnIndex * t + r.layoutColumnIndex * this._presetWiredStyle.genericHorizontalSpacing;
        a = Math.max(t, e - s);
      }
      r.resizeToWidth(a);
      if (this._columns > 1) {
        let s = this._rowLists[r.layoutRowIndex];
        if (r.window.height > s.height) {
          s.height = r.window.height;
        }
      }
    }
  }
  get itemList() {
    return this._container.findChildByName("radio_button_list");
  }
  get window() {
    return this._container;
  }
  get childPresets() {
    return this._radioButtons.slice();
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._radioButtons = null;
      this._onChange = null;
      this._rowLists = null;
    }
  }
};
