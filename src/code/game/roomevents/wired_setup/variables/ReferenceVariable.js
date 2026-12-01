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
    let e = this._variableDropdown.selectedId;
    return e < 0 || e >= this._listedVariableIds.length ? [WiredVariable.NO_VARIABLE_ID] : [this._listedVariableIds[e]];
  }
  readIntParamsFromForm() {
    return [this._readOnlyCheckbox.get(0).selected ? 1 : 0];
  }
  onEditStart(e) {
    super.onEditStart(e);
    let t = e.variableIds != null && e.variableIds.length > 0 ? e.variableIds[0] : WiredVariable.NO_VARIABLE_ID;
    this._readOnlyCheckbox.get(0).selected = e.intParams[0] !== 0;
    this._formInitialized = false;
    let r = e.wiredContext.referenceVariablesList;
    this.initRooms(t, r);
    this.refreshVariables(t);
    this._latestSelectedVariable = this.findVariableById(t);
    this.initialVariableName = e.stringParam;
    this._formInitialized = true;
    this.setEditable(r != null);
  }
  readStringParamFromForm() {
    return this._variableName.variableName;
  }
  get inputMode() {
    return NewDefaultVariableType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._variableName = e.createVariableNameSection();
    this._roomDropdown = e.createDropdown(
      new DropdownParam(this.l("variables.room_selection.tooltip"), null, this.onRoomSelected),
    );
    let a = e.createSection(this.l("variables.room_selection"), this._roomDropdown);
    this._variableDropdown = e.createDropdown(
      new DropdownParam(this.l("variables.variable_selection.tooltip"), null, this.onVariableDropdownSelected),
    );
    let s = e.createSection(this.l("variables.variable_ref_selection"), this._variableDropdown);
    this._readOnlyCheckbox = e.createCheckboxGroup([new CheckboxOptionParam(this.l("variables.settings.read_only"))]);
    let o = e.createSection(this.l("variables.settings"), this._readOnlyCheckbox);
    r.addElements(this._variableName, a, s, o);
  }
  setEditable(e) {
    this._variableName.disabled = !e;
    this._roomDropdown.disabled = !e;
    this._variableDropdown.disabled = !e;
    this._readOnlyCheckbox.disabled = !e;
  }
  initRooms(e, t) {
    this._variablesByRoom = new Map();
    this._rooms = [];
    let r = null;
    let a = new Map();
    this._selectedRoomId = -1;
    if (t != null) {
      for (let o of t.sharedVariables) {
        let d = a.get(o.roomId) ?? null;
        if (d == null) {
          d = { id: o.roomId, name: o.roomName };
          a.set(o.roomId, d);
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
  onVariableSelected(e) {
    if (
      this._variableName.variableName.length === 0 ||
      (this._latestSelectedVariable != null &&
        this._latestSelectedVariable.variableName === this._variableName.variableName)
    ) {
      this._variableName.variableName = e == null ? "" : e.variableName;
    }
    this._latestSelectedVariable = e;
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
