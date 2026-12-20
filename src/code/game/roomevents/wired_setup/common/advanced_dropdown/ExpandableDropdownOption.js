var ExpandableDropdownOption = class {
  constructor(id, displayString, isAdvanced = false) {
    this._id = id;
    this._displayString = displayString;
    this._isAdvanced = isAdvanced;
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
