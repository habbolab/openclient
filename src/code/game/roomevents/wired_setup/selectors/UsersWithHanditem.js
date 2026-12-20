var UsersWithHanditem = class UsersWithHanditem extends DefaultSelectorType {
  static {
    __name(this, "UsersWithHanditem");
  }
  static DEFAULT_CODES = [0, 2, 5, 7, 8, 9, 10, 27];
  _handItemDropdown = null;
  _captureButton = null;
  _options = [];
  get code() {
    return SelectorCodes.USERS_WITH_HANDITEM;
  }
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._options = this.createOptions(UsersWithHanditem.DEFAULT_CODES);
    this._handItemDropdown = presetManager.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.handitem"), this._options),
    );
    this._captureButton = presetManager.createButton(this.l("capture.handitem"), this.captureHanditem);
    let section = presetManager.createSection(
      this.l("handitem"),
      presetManager.createSimpleListView(true, [this._handItemDropdown, this._captureButton]),
    );
    wiredUIBuilder.addElements(section);
  }
  readIntParamsFromForm() {
    let selectedId = this._handItemDropdown.selectedId;
    return [selectedId === -1 ? 0 : selectedId];
  }
  onEditStart(triggerable) {
    this.setSelectedHandItemByCode(triggerable.intParams[0]);
  }
  createOptions(codes) {
    return codes.map((code) => new ExpandableDropdownOption(code, "${handitem" + code + "}"));
  }
  ensureOptionExists(code) {
    if (code < 0) return;
    if (!this._options.some((option) => option.id === code)) {
      this._options.push(new ExpandableDropdownOption(code, "${handitem" + code + "}"));
    }
    let selectedIndex = -1;
    for (let i = 0; i < this._options.length; i += 1)
      if (this._options[i].id === code) {
        selectedIndex = i;
      }
    this._handItemDropdown.reinit(this._options, selectedIndex);
  }
  setSelectedHandItemByCode(code) {
    this.ensureOptionExists(code);
    this._handItemDropdown.selectedId = code;
  }
  captureHanditem = __name(() => {
    let number = this.roomEvents.roomEngine
      .getRoomObject(
        this.roomEvents.roomSession.roomId,
        this.roomEvents.roomSession.ownUserRoomId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      )
      .getModel()
      .getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT);
    this.setSelectedHandItemByCode(number);
  }, "captureHanditem");
};
