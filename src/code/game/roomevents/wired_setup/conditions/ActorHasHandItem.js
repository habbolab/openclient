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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._options = this.createOptions(ActorHasHandItem.DEFAULT_CODES);
    this._handItemDropdown = presetManager.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.handitem"), this._options),
    );
    this._captureButton = presetManager.createButton(this.l("capture.handitem"), this.captureHanditem);
    wiredUIBuilder.addElements(
      presetManager.createSection(
        this.l("handitem"),
        presetManager.createSimpleListView(true, [this._handItemDropdown, this._captureButton]),
      ),
    );
  }
  readIntParamsFromForm() {
    let selectedId = this._handItemDropdown.selectedId;
    return [selectedId === -1 ? 0 : selectedId];
  }
  onEditStart(triggerable) {
    this.setSelectedHandItemByCode(triggerable.intParams[0]);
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
    for (let i = 0; i < this._options.length; i += 1)
      if (this._options[i].id === e) {
        r = i;
      }
    this._handItemDropdown.reinit(this._options, r);
  }
  setSelectedHandItemByCode(e) {
    this.ensureOptionExists(e);
    this._handItemDropdown.selectedId = e;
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
