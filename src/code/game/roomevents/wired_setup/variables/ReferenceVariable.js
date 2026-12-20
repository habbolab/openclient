var ReferenceVariable = class extends NewDefaultVariableType {
  static {
    __name(this, "ReferenceVariable");
  }
  _variableName = null;
  _roomDropdown = null;
  _variableDropdown = null;
  _readOnlyCheckbox = null;
  _latestSelectedVariable = null;
  _rooms = [];
  _variablesByRoom = new Map();
  _listedVariableIds = null;
  _listedVariables = null;
  _selectedRoomId = -1;
  _formInitialized = false;
  get code() {
    return VariableCodes.REFERENCE_VARIABLE;
  }
  readVariableIdsFromForm() {
    if (this._listedVariableIds == null) return [WiredVariable.NO_VARIABLE_ID];
    let selectedId = this._variableDropdown.selectedId;
    return selectedId < 0 || selectedId >= this._listedVariableIds.length
      ? [WiredVariable.NO_VARIABLE_ID]
      : [this._listedVariableIds[selectedId]];
  }
  readIntParamsFromForm() {
    return [this._readOnlyCheckbox.get(0).selected ? 1 : 0];
  }
  onEditStart(triggerable) {
    super.onEditStart(triggerable);
    let t =
      triggerable.variableIds != null && triggerable.variableIds.length > 0
        ? triggerable.variableIds[0]
        : WiredVariable.NO_VARIABLE_ID;
    this._readOnlyCheckbox.get(0).selected = triggerable.intParams[0] !== 0;
    this._formInitialized = false;
    let referenceVariablesList = triggerable.wiredContext.referenceVariablesList;
    this.initRooms(t, referenceVariablesList);
    this.refreshVariables(t);
    this._latestSelectedVariable = this.findVariableById(t);
    this.initialVariableName = triggerable.stringParam;
    this._formInitialized = true;
    this.setEditable(referenceVariablesList != null);
  }
  readStringParamFromForm() {
    return this._variableName.variableName;
  }
  get inputMode() {
    return NewDefaultVariableType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._variableName = presetManager.createVariableNameSection();
    this._roomDropdown = presetManager.createDropdown(
      new DropdownParam(this.l("variables.room_selection.tooltip"), null, this.onRoomSelected),
    );
    let section = presetManager.createSection(this.l("variables.room_selection"), this._roomDropdown);
    this._variableDropdown = presetManager.createDropdown(
      new DropdownParam(this.l("variables.variable_selection.tooltip"), null, this.onVariableDropdownSelected),
    );
    let section2 = presetManager.createSection(this.l("variables.variable_ref_selection"), this._variableDropdown);
    this._readOnlyCheckbox = presetManager.createCheckboxGroup([
      new CheckboxOptionParam(this.l("variables.settings.read_only")),
    ]);
    let section3 = presetManager.createSection(this.l("variables.settings"), this._readOnlyCheckbox);
    wiredUIBuilder.addElements(this._variableName, section, section2, section3);
  }
  setEditable(e) {
    this._variableName.disabled = !e;
    this._roomDropdown.disabled = !e;
    this._variableDropdown.disabled = !e;
    this._readOnlyCheckbox.disabled = !e;
  }
  initRooms(e, sharedVariableList) {
    this._variablesByRoom = new Map();
    this._rooms = [];
    let r = null;
    let map = new Map();
    this._selectedRoomId = -1;
    if (sharedVariableList != null) {
      for (let o of sharedVariableList.sharedVariables) {
        let d = map.get(o.roomId) ?? null;
        if (d == null) {
          d = { id: o.roomId, name: o.roomName };
          map.set(o.roomId, d);
          this._rooms.push(d);
        }
        if (!this._variablesByRoom.has(o.roomId)) {
          this._variablesByRoom.set(o.roomId, []);
        }
        this._variablesByRoom.get(o.roomId).push(o.wiredVariable);
        if (o.wiredVariable.variableId === e) {
          r = d;
        }
      }
      this._rooms.sort((o, d) => o.name.localeCompare(d.name));
    }
    if (r != null) {
      this._selectedRoomId = r.id;
    }
    let s = [];
    for (let o of this._rooms) s.push(new ExpandableDropdownOption(o.id, o.name));
    this._roomDropdown.reinit(s, this._selectedRoomId);
  }
  refreshVariables(e) {
    this._listedVariableIds = [];
    this._listedVariables = [];
    let t = [];
    let r = -1;
    if (this._variablesByRoom.has(this._selectedRoomId)) {
      let a = this._variablesByRoom.get(this._selectedRoomId);
      let s = 0;
      for (let o of a) {
        t.push(new ExpandableDropdownOption(s, o.variableName));
        this._listedVariableIds.push(o.variableId);
        this._listedVariables.push(o);
        if (o.variableId === e) {
          r = s;
        }
        s += 1;
      }
    }
    this._variableDropdown.reinit(t, r);
  }
  applyRoomSelection = __name((e) => {
    if (!(!this._formInitialized || e == null)) {
      if (this._selectedRoomId !== e.id) {
        this._selectedRoomId = e.id;
        this.refreshVariables(WiredVariable.NO_VARIABLE_ID);
        this.onVariableSelected(null);
      }
    }
  }, "applyRoomSelection");
  applyVariableSelection = __name((e) => {
    if (!this._formInitialized) return;
    let t = e == null ? -1 : e.id;
    let r =
      this._listedVariables != null && t >= 0 && t < this._listedVariables.length
        ? (this._listedVariables[t] ?? null)
        : null;
    this.onVariableSelected(r);
  }, "applyVariableSelection");
  onVariableSelected(latestSelectedVariable) {
    if (
      this._variableName.variableName.length === 0 ||
      (this._latestSelectedVariable != null &&
        this._latestSelectedVariable.variableName === this._variableName.variableName)
    ) {
      this._variableName.variableName = latestSelectedVariable == null ? "" : latestSelectedVariable.variableName;
    }
    this._latestSelectedVariable = latestSelectedVariable;
  }
  onRoomSelected = __name((...e) => {
    this.applyRoomSelection(e[0] ?? null);
  }, "onRoomSelected");
  onVariableDropdownSelected = __name((...e) => {
    this.applyVariableSelection(e[0] ?? null);
  }, "onVariableDropdownSelected");
  findVariableById(e) {
    for (let t of this._variablesByRoom.values()) for (let r of t) if (r.variableId === e) return r;
    return null;
  }
  get variableNameSection() {
    return this._variableName;
  }
};
