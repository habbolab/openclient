var ExpandableDropdownOption = class {
  constructor(e, t, r = false) {
    this._id = e;
    this._displayString = t;
    this._isAdvanced = r;
  }
  static {
    __name(this, "ExpandableDropdownOption");
  }
  get id() {
    return this._id;
  }
  get displayString() {
    return this._displayString;
  }
  get isAdvanced() {
    return this._isAdvanced;
  }
};
