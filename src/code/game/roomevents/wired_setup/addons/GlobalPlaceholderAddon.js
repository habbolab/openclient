var GlobalPlaceholderAddon = class extends DefaultAddonType {
  static {
    __name(this, "GlobalPlaceholderAddon");
  }
  _placeholderNameSection = null;
  _valueSourceGroup = null;
  _valueInput = null;
  _roomDropdown = null;
  _placeholderDropdown = null;
  _sharedPlaceholderList = null;
  _lastSelectedPlaceholderName = null;
  get code() {
    return AddonCodes.GLOBAL_PLACEHOLDER;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._placeholderNameSection = e.createPlaceholderNameSection(this.l("texts.placeholder_name"), "$");
    this._valueInput = e.createTextInput(new TextInputParam("", 100));
    this._roomDropdown = e.createNamedDropdown(
      new DropdownParam(this.l("room_selection.tooltip"), [], (...s) => {
        this.initPlaceholdersForRoom(s[0]);
      }),
      this.l("room_selection"),
    );
    this._placeholderDropdown = e.createNamedDropdown(
      new DropdownParam(this.l("placeholder_selection.tooltip"), [], (...s) => {
        this.onPlaceholderSelected(s[0]);
      }),
      this.l("placeholder_selection"),
    );
    this._valueSourceGroup = e.createRadioGroup([
      new RadioButtonParam(0, this.l("from_value"), null, this._valueInput),
      new RadioButtonParam(
        1,
        this.l("from_another_room"),
        null,
        e.createSimpleListView(true, [this._roomDropdown, this._placeholderDropdown]),
      ),
    ]);
    let a = e.createSection(this.l("choose_type"), this._valueSourceGroup);
    r.addElements(this._placeholderNameSection, a);
  }
  onEditStart(e) {
    this._lastSelectedPlaceholderName = null;
    let t = e.getInt(0);
    let r = e.getString(0);
    this._placeholderNameSection.placeholderName = r;
    this._sharedPlaceholderList = e.wiredContext.referencePlaceholderList;
    this._valueSourceGroup.setOptionDisabled(1, this._sharedPlaceholderList == null);
    this._valueSourceGroup.setOptionDisabled(0, this._sharedPlaceholderList == null && t === 1);
    this._valueSourceGroup.selected = t;
    this._roomDropdown.reset();
    this._placeholderDropdown.reset();
    if (t === 0) {
      this._valueInput.text = e.getString(1);
      if (this._sharedPlaceholderList != null) {
        this._roomDropdown.reinit(this.findRooms(), -1);
      }
    } else {
      this._valueInput.text = "";
      let a = e.getString(1);
      let s = e.getInt(2);
      this._roomDropdown.reinit(this.findRooms(), s);
      this.initPlaceholdersForRoom(this._roomDropdown.selected, a);
      this._lastSelectedPlaceholderName = this._placeholderDropdown.selected?._rd1c4900accedcf ?? null;
    }
  }
  readIntParamsFromForm() {
    return [
      this._valueSourceGroup.selected,
      0,
      this._valueSourceGroup.selected === 0 ? 0 : this._roomDropdown.selectedId,
    ];
  }
  readStringParamFromForm() {
    let e = this._placeholderNameSection.placeholderName + "	";
    if (this._valueSourceGroup.selected === 0) {
      e += this._valueInput.text;
    } else {
      if (this._placeholderDropdown.selected != null) {
        e += this._placeholderDropdown.selected._rd1c4900accedcf;
      }
    }
    return e;
  }
  initPlaceholdersForRoom = __name((e, t = null) => {
    if (e == null) {
      this._placeholderDropdown.reset();
      return;
    }
    let r = [];
    let a = -1;
    if (this._sharedPlaceholderList != null)
      for (let s of this._sharedPlaceholderList.sharedPlaceholders)
        if (s.roomId === e.id) {
          if (t != null && s.placeholderName === t) {
            a = r.length;
          }
          r.push(new ExpandableDropdownOption(r.length, s.placeholderName));
        }
    this._placeholderDropdown.reinit(r, a);
  }, "initPlaceholdersForRoom");
  onPlaceholderSelected = __name((e) => {
    if (
      this._placeholderNameSection.placeholderName.length === 0 ||
      (this._lastSelectedPlaceholderName != null &&
        this._lastSelectedPlaceholderName === this._placeholderNameSection.placeholderName)
    ) {
      this._placeholderNameSection.placeholderName = e?._rd1c4900accedcf ?? "";
    }
    this._lastSelectedPlaceholderName = this._placeholderDropdown.selected?._rd1c4900accedcf ?? null;
  }, "onPlaceholderSelected");
  findRooms() {
    let e = new Set();
    let t = [];
    if (this._sharedPlaceholderList != null)
      for (let r of this._sharedPlaceholderList.sharedPlaceholders)
        if (!e.has(r.roomId)) {
          t.push(new ExpandableDropdownOption(r.roomId, r.roomName));
          e.add(r.roomId);
        }
    t.sort((r, a) => r._rd1c4900accedcf.localeCompare(a._rd1c4900accedcf));
    return t;
  }
};
