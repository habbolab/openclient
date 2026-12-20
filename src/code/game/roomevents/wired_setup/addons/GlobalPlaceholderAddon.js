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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._placeholderNameSection = presetManager.createPlaceholderNameSection(this.l("texts.placeholder_name"), "$");
    this._valueInput = presetManager.createTextInput(new TextInputParam("", 100));
    this._roomDropdown = presetManager.createNamedDropdown(
      new DropdownParam(this.l("room_selection.tooltip"), [], (...args) => {
        this.initPlaceholdersForRoom(args[0]);
      }),
      this.l("room_selection"),
    );
    this._placeholderDropdown = presetManager.createNamedDropdown(
      new DropdownParam(this.l("placeholder_selection.tooltip"), [], (...args) => {
        this.onPlaceholderSelected(args[0]);
      }),
      this.l("placeholder_selection"),
    );
    this._valueSourceGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("from_value"), null, this._valueInput),
      new RadioButtonParam(
        1,
        this.l("from_another_room"),
        null,
        presetManager.createSimpleListView(true, [this._roomDropdown, this._placeholderDropdown]),
      ),
    ]);
    let section = presetManager.createSection(this.l("choose_type"), this._valueSourceGroup);
    wiredUIBuilder.addElements(this._placeholderNameSection, section);
  }
  onEditStart(triggerable) {
    this._lastSelectedPlaceholderName = null;
    let int = triggerable.getInt(0);
    let string = triggerable.getString(0);
    this._placeholderNameSection.placeholderName = string;
    this._sharedPlaceholderList = triggerable.wiredContext.referencePlaceholderList;
    this._valueSourceGroup.setOptionDisabled(1, this._sharedPlaceholderList == null);
    this._valueSourceGroup.setOptionDisabled(0, this._sharedPlaceholderList == null && int === 1);
    this._valueSourceGroup.selected = int;
    this._roomDropdown.reset();
    this._placeholderDropdown.reset();
    if (int === 0) {
      this._valueInput.text = triggerable.getString(1);
      if (this._sharedPlaceholderList != null) {
        this._roomDropdown.reinit(this.findRooms(), -1);
      }
    } else {
      this._valueInput.text = "";
      let string = triggerable.getString(1);
      let int = triggerable.getInt(2);
      this._roomDropdown.reinit(this.findRooms(), int);
      this.initPlaceholdersForRoom(this._roomDropdown.selected, string);
      this._lastSelectedPlaceholderName = this._placeholderDropdown.selected?.displayString ?? null;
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
    let text = this._placeholderNameSection.placeholderName + "	";
    if (this._valueSourceGroup.selected === 0) {
      text += this._valueInput.text;
    } else {
      if (this._placeholderDropdown.selected != null) {
        text += this._placeholderDropdown.selected.displayString;
      }
    }
    return text;
  }
  initPlaceholdersForRoom = __name((room, placeholderName = null) => {
    if (room == null) {
      this._placeholderDropdown.reset();
      return;
    }
    let options = [];
    let selectedIndex = -1;
    if (this._sharedPlaceholderList != null)
      for (let sharedPlaceholder of this._sharedPlaceholderList.sharedPlaceholders)
        if (sharedPlaceholder.roomId === room.id) {
          if (placeholderName != null && sharedPlaceholder.placeholderName === placeholderName) {
            selectedIndex = options.length;
          }
          options.push(new ExpandableDropdownOption(options.length, sharedPlaceholder.placeholderName));
        }
    this._placeholderDropdown.reinit(options, selectedIndex);
  }, "initPlaceholdersForRoom");
  onPlaceholderSelected = __name((option) => {
    if (
      this._placeholderNameSection.placeholderName.length === 0 ||
      (this._lastSelectedPlaceholderName != null &&
        this._lastSelectedPlaceholderName === this._placeholderNameSection.placeholderName)
    ) {
      this._placeholderNameSection.placeholderName = option?.displayString ?? "";
    }
    this._lastSelectedPlaceholderName = this._placeholderDropdown.selected?.displayString ?? null;
  }, "onPlaceholderSelected");
  findRooms() {
    let roomIds = new Set();
    let options = [];
    if (this._sharedPlaceholderList != null)
      for (let sharedPlaceholder of this._sharedPlaceholderList.sharedPlaceholders)
        if (!roomIds.has(sharedPlaceholder.roomId)) {
          options.push(new ExpandableDropdownOption(sharedPlaceholder.roomId, sharedPlaceholder.roomName));
          roomIds.add(sharedPlaceholder.roomId);
        }
    options.sort((first, second) => first.displayString.localeCompare(second.displayString));
    return options;
  }
};
