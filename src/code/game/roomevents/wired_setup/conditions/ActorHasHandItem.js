var ActorHasHandItem = class ActorHasHandItem extends DefaultConditionType {
  static {
    __name(this, "ActorHasHandItem");
  }
  static DEFAULT_CODES = [0, 2, 5, 7, 8, 9, 10, 27];
  _handItemDropdown = null;
  _captureButton = null;
  _options = [];
  get code() {
    return ConditionCodes.ACTOR_HAS_HANDITEM;
  }
  get negativeCode() {
    return ConditionCodes.NOT_HAS_HANDITEM;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._options = this.createOptions(ActorHasHandItem.DEFAULT_CODES);
    this._handItemDropdown = e.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.handitem"), this._options),
    );
    this._captureButton = e.createButton(this.l("capture.handitem"), this.captureHanditem);
    r.addElements(
      e.createSection(this.l("handitem"), e.createSimpleListView(true, [this._handItemDropdown, this._captureButton])),
    );
  }
  readIntParamsFromForm() {
    let e = this._handItemDropdown.selectedId;
    return [e === -1 ? 0 : e];
  }
  onEditStart(e) {
    this.setSelectedHandItemByCode(e.intParams[0]);
  }
  createOptions(e) {
    let t = [];
    for (let r of e) t.push(new ExpandableDropdownOption(r, `\${handitem${r}}`));
    return t;
  }
  ensureOptionExists(e) {
    if (e < 0) return;
    let t = false;
    for (let a of this._options)
      if (a.id === e) {
        t = true;
        break;
      }
    if (!t) {
      this._options.push(new ExpandableDropdownOption(e, `\${handitem${e}}`));
    }
    let r = -1;
    for (let a = 0; a < this._options.length; a += 1)
      if (this._options[a].id === e) {
        r = a;
      }
    this._handItemDropdown.reinit(this._options, r);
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
