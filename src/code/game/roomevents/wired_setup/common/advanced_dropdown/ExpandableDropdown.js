var ExpandableDropdown = class {
  constructor(dropdown, showMoreLocalization, onChangeCallback = null) {
    this._dropdown = dropdown;
    this._showMoreLocalization = showMoreLocalization;
    this._onChangeCallback = onChangeCallback;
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
  init(options, t) {
    this._options = options;
    this._ignoreNextCollapse = false;
    this._advancedShown = false;
    this._currentOptionId = 0;
    this.populate(t);
  }
  get selectedOption() {
    let selection = this._dropdown.selection;
    return selection < 0 || selection >= this._dropdownOptions.length
      ? null
      : (this._dropdownOptions[selection] ?? null);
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
  populate(currentOptionId, t = false) {
    let r = -1;
    this._dropdownOptions.splice(0, this._dropdownOptions.length);
    let a = [];
    for (let s of this._options) {
      if (currentOptionId === s.id && ((r = this._dropdownOptions.length), s.isAdvanced && !t)) {
        this._advancedShown = true;
        this.populate(currentOptionId, true);
        return;
      }
      if (!s.isAdvanced || t) {
        this._dropdownOptions.push(s);
        a.push(s.displayString);
      }
    }
    if (this.advancedOptionsAvailable && !t) {
      a.push(this._showMoreLocalization);
    }
    this._ignoreNextCollapse = true;
    this._dropdown.populateWithVector(a);
    if (r !== -1) {
      this._dropdown.selection = r;
      this._currentOptionId = currentOptionId;
    } else {
      this._currentOptionId = -1;
    }
  }
  get advancedOptionsAvailable() {
    return this._options.some((e) => e.isAdvanced);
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
    if (this._advancedShown && (this.selectedOption == null || !this.selectedOption.isAdvanced)) {
      this._advancedShown = false;
      this.populate(this.selectedOptionId, false);
    }
  }, "onDropdownCollapse");
};
