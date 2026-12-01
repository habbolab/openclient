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
  buildInputs(e, t, r) {
    this._options = this.createOptions(UsersWithHanditem.DEFAULT_CODES);
    this._handItemDropdown = e.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.handitem"), this._options),
    );
    this._captureButton = e.createButton(this.l("capture.handitem"), this.captureHanditem);
    let a = e.createSection(
      this.l("handitem"),
      e.createSimpleListView(true, [this._handItemDropdown, this._captureButton]),
    );
    r.addElements(a);
  }
  readIntParamsFromForm() {
    let e = this._handItemDropdown.selectedId;
    return [e === -1 ? 0 : e];
  }
  onEditStart(e) {
    this.setSelectedHandItemByCode(e.intParams[0]);
  }
  createOptions(e) {
    return e.map((t) => new ExpandableDropdownOption(t, "${handitem" + t + "}"));
  }
  ensureOptionExists(e) {
    if (e < 0) return;
    if (!this._options.some((r) => r.id === e)) {
      this._options.push(new ExpandableDropdownOption(e, "${handitem" + e + "}"));
    }
    let t = -1;
    for (let r = 0; r < this._options.length; r += 1)
      if (this._options[r].id === e) {
        t = r;
      }
    this._handItemDropdown.reinit(this._options, t);
  }
  setSelectedHandItemByCode(e) {
    this.ensureOptionExists(e);
    this._handItemDropdown.selectedId = e;
  }
  captureHanditem = __name(() => {
    let e = this.roomEvents.roomEngine
      .getRoomObject(
        this.roomEvents.roomSession.roomId,
        this.roomEvents.roomSession.ownUserRoomId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
      )
      .getModel()
      .getNumber(RoomObjectVariableEnum.AVATAR_CARRY_OBJECT);
    this.setSelectedHandItemByCode(e);
  }, "captureHanditem");
};
