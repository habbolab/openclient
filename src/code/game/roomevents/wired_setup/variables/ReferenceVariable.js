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
    let variableId =
      triggerable.variableIds != null && triggerable.variableIds.length > 0
        ? triggerable.variableIds[0]
        : WiredVariable.NO_VARIABLE_ID;
    this._readOnlyCheckbox.get(0).selected = triggerable.intParams[0] !== 0;
    this._formInitialized = false;
    let referenceVariablesList = triggerable.wiredContext.referenceVariablesList;
    this.initRooms(variableId, referenceVariablesList);
    this.refreshVariables(variableId);
    this._latestSelectedVariable = this.findVariableById(variableId);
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
    let variableSection = presetManager.createSection(
      this.l("variables.variable_ref_selection"),
      this._variableDropdown,
    );
    this._readOnlyCheckbox = presetManager.createCheckboxGroup([
      new CheckboxOptionParam(this.l("variables.settings.read_only")),
    ]);
    let settingsSection = presetManager.createSection(this.l("variables.settings"), this._readOnlyCheckbox);
    wiredUIBuilder.addElements(this._variableName, section, variableSection, settingsSection);
  }
  setEditable(editable) {
    this._variableName.disabled = !editable;
    this._roomDropdown.disabled = !editable;
    this._variableDropdown.disabled = !editable;
    this._readOnlyCheckbox.disabled = !editable;
  }
  initRooms(variableId, sharedVariableList) {
    this._variablesByRoom = new Map();
    this._rooms = [];
    let selectedRoom = null;
    let map = new Map();
    this._selectedRoomId = -1;
    if (sharedVariableList != null) {
      for (let sharedVariable of sharedVariableList.sharedVariables) {
        let room = map.get(sharedVariable.roomId) ?? null;
        if (room == null) {
          room = { id: sharedVariable.roomId, name: sharedVariable.roomName };
          map.set(sharedVariable.roomId, room);
          this._rooms.push(room);
        }
        if (!this._variablesByRoom.has(sharedVariable.roomId)) {
          this._variablesByRoom.set(sharedVariable.roomId, []);
        }
        this._variablesByRoom.get(sharedVariable.roomId).push(sharedVariable.wiredVariable);
        if (sharedVariable.wiredVariable.variableId === variableId) {
          selectedRoom = room;
        }
      }
      this._rooms.sort((roomA, roomB) => roomA.name.localeCompare(roomB.name));
    }
    if (selectedRoom != null) {
      this._selectedRoomId = selectedRoom.id;
    }
    let dropdownOptions = [];
    for (let room of this._rooms) dropdownOptions.push(new ExpandableDropdownOption(room.id, room.name));
    this._roomDropdown.reinit(dropdownOptions, this._selectedRoomId);
  }
  refreshVariables(variableId) {
    this._listedVariableIds = [];
    this._listedVariables = [];
    let dropdownOptions = [];
    let selectedIndex = -1;
    if (this._variablesByRoom.has(this._selectedRoomId)) {
      let roomVariables = this._variablesByRoom.get(this._selectedRoomId);
      let index = 0;
      for (let variable of roomVariables) {
        dropdownOptions.push(new ExpandableDropdownOption(index, variable.variableName));
        this._listedVariableIds.push(variable.variableId);
        this._listedVariables.push(variable);
        if (variable.variableId === variableId) {
          selectedIndex = index;
        }
        index += 1;
      }
    }
    this._variableDropdown.reinit(dropdownOptions, selectedIndex);
  }
  applyRoomSelection = __name((room) => {
    if (!(!this._formInitialized || room == null)) {
      if (this._selectedRoomId !== room.id) {
        this._selectedRoomId = room.id;
        this.refreshVariables(WiredVariable.NO_VARIABLE_ID);
        this.onVariableSelected(null);
      }
    }
  }, "applyRoomSelection");
  applyVariableSelection = __name((option) => {
    if (!this._formInitialized) return;
    let optionIndex = option == null ? -1 : option.id;
    let variable =
      this._listedVariables != null && optionIndex >= 0 && optionIndex < this._listedVariables.length
        ? (this._listedVariables[optionIndex] ?? null)
        : null;
    this.onVariableSelected(variable);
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
  onRoomSelected = __name((...args) => {
    this.applyRoomSelection(args[0] ?? null);
  }, "onRoomSelected");
  onVariableDropdownSelected = __name((...args) => {
    this.applyVariableSelection(args[0] ?? null);
  }, "onVariableDropdownSelected");
  findVariableById(variableId) {
    for (let roomVariables of this._variablesByRoom.values())
      for (let variable of roomVariables) if (variable.variableId === variableId) return variable;
    return null;
  }
  get variableNameSection() {
    return this._variableName;
  }
};
