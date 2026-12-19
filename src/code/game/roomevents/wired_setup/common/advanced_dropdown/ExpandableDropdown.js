var ExpandableDropdown = class {
  constructor(e, t, r = null) {
    this._dropdown = e;
    this._showMoreLocalization = t;
    this._onChangeCallback = r;
    this._dropdown.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectAction);
    this._dropdown.addEventListener(WindowEvent.WINDOW_EVENT_COLLAPSE, this.onDropdownCollapse);
  }
  static {
    __name(this, "ExpandableDropdown");
  }
  _disposed = false;
  _advancedShown = false;
  _ignoreNextCollapse = false;
  _currentOptionId = 0;
  _options = [];
  _dropdownOptions = [];
  get disposed() {
    return this._disposed;
  }
  get dropdownOptions() {
    return this._dropdownOptions;
  }
  init(e, t) {
    this._options = e;
    this._ignoreNextCollapse = false;
    this._advancedShown = false;
    this._currentOptionId = 0;
    this.populate(t);
  }
  get selectedOption() {
    let e = this._dropdown.selection;
    return e < 0 || e >= this._dropdownOptions.length ? null : (this._dropdownOptions[e] ?? null);
  }
  get selectedOptionId() {
    return this.selectedOption?.id ?? -1;
  }
  set selectedOptionId(e) {
    this.init(this._options, e);
  }
  dispose() {
    if (!this._disposed) {
      this._dropdown?.dispose();
      this._dropdown = null;
      this._onChangeCallback = null;
      this._options = [];
      this._showMoreLocalization = null;
      this._dropdownOptions = [];
      this._disposed = true;
    }
  }
  populate(e, t = false) {
    let r = -1;
    this._dropdownOptions.splice(0, this._dropdownOptions.length);
    let a = [];
    for (let s of this._options) {
      if (e === s.id && ((r = this._dropdownOptions.length), s._rf63372e60f880e && !t)) {
        this._advancedShown = true;
        this.populate(e, true);
        return;
      }
      if (!s._rf63372e60f880e || t) {
        this._dropdownOptions.push(s);
        a.push(s._rd1c4900accedcf);
      }
    }
    if (this.advancedOptionsAvailable && !t) {
      a.push(this._showMoreLocalization);
    }
    this._ignoreNextCollapse = true;
    this._dropdown.populateWithVector(a);
    if (r !== -1) {
      this._dropdown.selection = r;
      this._currentOptionId = e;
    } else {
      this._currentOptionId = -1;
    }
  }
  get advancedOptionsAvailable() {
    return this._options.some((e) => e._rf63372e60f880e);
  }
  onSelectAction = __name((e) => {
    if (this._dropdown.selection >= this._dropdownOptions.length) {
      this._advancedShown = true;
      this.populate(this._currentOptionId, true);
      this._dropdown.openMenu();
      return;
    }
    this._currentOptionId = this.selectedOptionId;
    this._onChangeCallback?.(this.selectedOption);
  }, "onSelectAction");
  onDropdownCollapse = __name((e) => {
    if (this._ignoreNextCollapse) {
      this._ignoreNextCollapse = false;
      return;
    }
    if (this._advancedShown && (this.selectedOption == null || !this.selectedOption._rf63372e60f880e)) {
      this._advancedShown = false;
      this.populate(this.selectedOptionId, false);
    }
  }, "onDropdownCollapse");
};
