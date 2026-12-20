var WiredMenuInspectionTab = class WiredMenuInspectionTab extends WiredMenuDefaultTab {
  static {
    __name(this, "WiredMenuInspectionTab");
  }
  static POLL_VARIABLES_MS = 500;
  static STATE_NOTHING = 0;
  static STATE_FETCHING_HOLDING_VARIABLES = 1;
  static STATE_AWAITING_VARIABLES = 2;
  static STATE_DISPLAYING = 3;
  static VARIABLES_COLUMN_VARIABLE = "variable";
  static VARIABLES_COLUMN_VALUE = "value";
  _variableValuesTableView;
  _typePicker;
  _holderPreviewer;
  _state = WiredMenuInspectionTab.STATE_NOTHING;
  _lastDataRequestTime = 0;
  _variablesById = Object.create(null);
  _data = null;
  _previousDataType = -1;
  _previousObjectId = 0;
  _highlightingForFurni = -1;
  _highlighter;
  _removedVariable = -1;
  _newVariablePicker;
  constructor(wiredMenuController, container) {
    super(wiredMenuController, container);
    this._highlighter = new VariableHoldersHighlighter(wiredMenuController.roomEvents);
    this._variableValuesTableView = new TableView(wiredMenuController.windowManager, this.variableValuesTableContainer);
    this._typePicker = new VariableTypePicker(this.typePickerContainer, this.onSelectVariableType);
    this._holderPreviewer = new VariableHolderPreviewer(this.previewContainer, wiredMenuController);
    this.createVariableValuesTable();
    this.createCreateVariableBubble();
    this.updateTableUI();
    this.updatePreviewUI();
    this.addMessageEvent(new WiredVariablesForObjectEvent((event) => this.onWiredVariablesForObject(event)));
    this.addMessageEvent(new WiredMenuErrorEvent((event) => this.onWiredMenuError(event)));
    this.highlightWiredButton.addEventListener(WindowMouseEvent.CLICK, this.onHighlightWiredsClicked);
    this.deleteVariableButton.addEventListener(WindowMouseEvent.CLICK, this.onDeleteVariableClicked);
    this.addVariableButton.addEventListener(WindowMouseEvent.CLICK, this.onAddVariableClicked);
    this.createVariableButton.addEventListener(WindowMouseEvent.CLICK, this.onCreateVariableClicked);
    container.procedure = this.windowProcedure;
  }
  startViewing() {
    super.startViewing();
    this.maybePollNewVariables(false);
  }
  stopViewing() {
    super.stopViewing();
    this.clearHighlights();
    this.createVariableBubble.visible = false;
  }
  dispose() {
    if (!this.disposed) {
      this.controller?.variablesSynchronizer?.removeListener(this.onAllVariables);
      this._typePicker.dispose();
      this._variableValuesTableView.dispose();
      this._state = WiredMenuInspectionTab.STATE_NOTHING;
      this._variablesById = Object.create(null);
      this._data = null;
      this._holderPreviewer.dispose();
      this._highlighter.dispose();
      super.dispose();
    }
  }
  update(deltaTime) {
    if (!this.isViewing) return;
    this._typePicker.update(deltaTime);
    let timer = getTimer();
    if (this._lastDataRequestTime < timer - WiredMenuInspectionTab.POLL_VARIABLES_MS && this.isDataReady()) {
      this.maybePollNewVariables();
    }
    this._highlighter.update(deltaTime);
  }
  inspectFurni(objectId, force = false) {
    if (
      !this.isViewing ||
      (this.pinCheckbox.isSelected && this._state === WiredMenuInspectionTab.STATE_DISPLAYING && !force)
    )
      return;
    if (force) {
      this.pinCheckbox.select();
    }
    let isFurniSelected = this._typePicker.selectedType === WiredObjectInspectionData.INSPECTION_TYPE_FURNI;
    if (force && !isFurniSelected) {
      this._typePicker.selectedType = WiredObjectInspectionData.INSPECTION_TYPE_FURNI;
      this.updatePreviewUI();
    } else if (!isFurniSelected) return;
    if (this._typePicker.selectedType === WiredObjectInspectionData.INSPECTION_TYPE_FURNI) {
      if (
        this._data != null &&
        this._data.type === WiredObjectInspectionData.INSPECTION_TYPE_FURNI &&
        this._data.objectId === objectId
      )
        return;
      this._state = WiredMenuInspectionTab.STATE_FETCHING_HOLDING_VARIABLES;
      this.updateLoadingState();
      this.requestVariablesForObject(WiredObjectInspectionData.INSPECTION_TYPE_FURNI, objectId);
    }
  }
  inspectUser(userIndex, force = false) {
    if (
      !this.isViewing ||
      (this.pinCheckbox.isSelected && this._state === WiredMenuInspectionTab.STATE_DISPLAYING && !force)
    )
      return;
    if (force) {
      this.pinCheckbox.select();
    }
    let isUserSelected = this._typePicker.selectedType === WiredObjectInspectionData.INSPECTION_TYPE_USER;
    if (force && !isUserSelected) {
      this._typePicker.selectedType = WiredObjectInspectionData.INSPECTION_TYPE_USER;
      this.updatePreviewUI();
    } else if (!isUserSelected) return;
    if (this._typePicker.selectedType === WiredObjectInspectionData.INSPECTION_TYPE_USER) {
      if (
        this._data != null &&
        this._data.type === WiredObjectInspectionData.INSPECTION_TYPE_USER &&
        this._data.userIndex === userIndex
      )
        return;
      this._state = WiredMenuInspectionTab.STATE_FETCHING_HOLDING_VARIABLES;
      this.updateLoadingState();
      this.requestVariablesForObject(WiredObjectInspectionData.INSPECTION_TYPE_USER, userIndex);
    }
  }
  isDataReady() {
    return (
      this._state === WiredMenuInspectionTab.STATE_NOTHING || this._state === WiredMenuInspectionTab.STATE_DISPLAYING
    );
  }
  createVariableValuesTable() {
    this._variableValuesTableView.initialize([
      new TableColumn(
        WiredMenuInspectionTab.VARIABLES_COLUMN_VARIABLE,
        this.loc("wiredmenu.inspection.variables.variable"),
        0.65,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        WiredMenuInspectionTab.VARIABLES_COLUMN_VALUE,
        this.loc("wiredmenu.inspection.variables.value"),
        0.35,
        TextFieldAutoSize.RIGHT,
      ),
    ]);
    this._variableValuesTableView.onCellEditCallback = this.onCellEdit;
    this._variableValuesTableView.onRowSelectedCallback = this.onRowSelected;
  }
  createCreateVariableBubble() {
    let layout = this.controller.roomEvents.wiredCtrl.presetManager.createLayout("search_tree_dropdown");
    this.variablePickerContainer.addChild(layout);
    this._newVariablePicker = new NewVariablePicker(
      this.controller.roomEvents,
      layout,
      this.variableFilter,
      this.onChangeCreateVariable,
    );
    this._newVariablePicker.width = this.variablePickerContainer.width;
    this.createVariableBubble.visible = false;
  }
  maybePollNewVariables(isPoll = true) {
    if (this._state === WiredMenuInspectionTab.STATE_DISPLAYING) {
      if (!isPoll) {
        this._state = WiredMenuInspectionTab.STATE_FETCHING_HOLDING_VARIABLES;
        this.updateLoadingState();
      }
      this.requestVariablesForObject(this._data.type, this.getObjectIdForType());
    }
  }
  getObjectIdForType() {
    return this._data.type === WiredObjectInspectionData.INSPECTION_TYPE_USER
      ? this._data.userIndex
      : this._data.type === WiredObjectInspectionData.INSPECTION_TYPE_FURNI
        ? this._data.objectId
        : 0;
  }
  clearDataAndState() {
    this._state = WiredMenuInspectionTab.STATE_NOTHING;
    let data = this._data;
    this._data = null;
    this.onDataChanged(data, null);
    this.updateTableUI();
  }
  onCellEdit = __name((tableObject, column, text) => {
    if (column !== WiredMenuInspectionTab.VARIABLES_COLUMN_VALUE) return;
    let valueObject = tableObject;
    let variable = valueObject?.variable;
    if (
      valueObject == null ||
      variable == null ||
      !this.controller.hasWritePermission ||
      !variable.hasValue ||
      !variable.canWriteValue
    )
      return;
    let intFromString = RoomEventsUtil.getIntFromString(text, -2147483648, true);
    if (intFromString !== -2147483648) {
      this.controller.send(
        new WiredSetObjectVariableValueMessageComposer(
          variable.variableTarget,
          this.getObjectIdForType(),
          variable.variableId,
          intFromString,
          WiredSetObjectVariableValueMessageComposer.ACTION_SET_VALUE,
        ),
      );
    }
  }, "onCellEdit");
  onAddVariableClicked = __name((event) => {
    if (this.createVariableBubble.visible) {
      this.createVariableBubble.visible = false;
    } else {
      this.controller.variablesSynchronizer.getAllVariables(this.initializeCreateVariableBubble, true);
    }
  }, "onAddVariableClicked");
  windowProcedure = __name((event, component) => {
    if (
      event.type === WindowMouseEvent.CLICK &&
      this.createVariableBubble.visible &&
      component.name !== "add_var_btn" &&
      !this.createVariableBubble.windowIsChild(component)
    ) {
      this.createVariableBubble.visible = false;
    }
  }, "windowProcedure");
  initializeCreateVariableBubble = __name((variables) => {
    this._newVariablePicker.init(new VariableList(variables), "", this._typePicker.selectedType);
    RoomEventsUtil.disableSection(this.createVariableButton, true);
    this.createVariableBubble.visible = true;
  }, "initializeCreateVariableBubble");
  onDeleteVariableClicked = __name((event) => {
    if (this._data == null) return;
    let selected = this._variableValuesTableView.selected;
    if (selected == null) return;
    let variable = selected.variable;
    if (!(!this.controller.hasWritePermission || !variable.canCreateAndDelete)) {
      this._removedVariable = this._variableValuesTableView.getIndexOfObject(selected);
      this.controller.send(
        new WiredSetObjectVariableValueMessageComposer(
          variable.variableTarget,
          this.getObjectIdForType(),
          variable.variableId,
          0,
          WiredSetObjectVariableValueMessageComposer.ACTION_DELETE,
        ),
      );
    }
  }, "onDeleteVariableClicked");
  onCreateVariableClicked = __name((event) => {
    if (this._data == null) return;
    let selected = this._newVariablePicker.selected;
    if (selected == null) return;
    this._newVariablePicker.finalize();
    let value = 0;
    if (selected.hasValue) {
      value = Number(this.valueInput.text) | 0;
    }
    this.controller.send(
      new WiredSetObjectVariableValueMessageComposer(
        selected.variableTarget,
        this.getObjectIdForType(),
        selected.variableId,
        value,
        WiredSetObjectVariableValueMessageComposer.ACTION_CREATE,
      ),
    );
    this.createVariableBubble.visible = false;
    this.valueInput.text = "0";
  }, "onCreateVariableClicked");
  onWiredVariablesForObject(wiredVariablesForObjectEvent) {
    if (
      this._state !== WiredMenuInspectionTab.STATE_FETCHING_HOLDING_VARIABLES &&
      this._state !== WiredMenuInspectionTab.STATE_DISPLAYING
    )
      return;
    let data = wiredVariablesForObjectEvent.getParser().data;
    if (data == null || data.type !== this._typePicker.selectedType) return;
    let previousData = this._data;
    this._data = data;
    this.onDataChanged(previousData, this._data);
    this._state = WiredMenuInspectionTab.STATE_AWAITING_VARIABLES;
    if (!this.controller.variablesSynchronizer.getAllVariables(this.onAllVariables, !this.allVariablesAvailable)) {
      this.updateLoadingState();
    }
  }
  onWiredMenuError(wiredMenuErrorEvent) {
    let parser = ClassUtils.getParserAs(wiredMenuErrorEvent, WiredMenuErrorMessageParser);
    if (
      parser != null &&
      parser.errorCode === WiredMenuErrorMessageParser.ERROR_OBJECT_NOT_FOUND &&
      this._state !== WiredMenuInspectionTab.STATE_DISPLAYING
    ) {
      this.clearDataAndState();
      this.updatePreviewUI();
      this.updateLoadingState();
    }
  }
  get allVariablesAvailable() {
    for (let variableId of this._data.variableValues.getKeys()) if (!(variableId in this._variablesById)) return false;
    return true;
  }
  updatePreviewUI() {
    let isGlobal = this._typePicker.selectedType === VariableExtraSourceTypes.GLOBAL_SOURCE;
    RoomEventsUtil.disableSection(this.pinContainer, isGlobal);
    let isFurni = this._typePicker.selectedType === WiredObjectInspectionData.INSPECTION_TYPE_FURNI;
    let isUser = this._typePicker.selectedType === WiredObjectInspectionData.INSPECTION_TYPE_USER;
    RoomEventsUtil.disableSection(
      this.highlightWiredButton,
      this._data == null ||
        this._data.type !== WiredObjectInspectionData.INSPECTION_TYPE_FURNI ||
        this._data.configuredInWireds == null ||
        this._data.configuredInWireds.length === 0,
    );
    this.highlightWiredButton.visible = isFurni;
    if (isGlobal) {
      this._holderPreviewer.setGlobalPlaceholder();
      return;
    }
    if (!isFurni && !isUser) {
      this._holderPreviewer.clearPreviewer();
      return;
    }
    if (this._state === WiredMenuInspectionTab.STATE_NOTHING) {
      if (isFurni) {
        this._holderPreviewer.setFurniInstructions();
      } else {
        if (isUser) {
          this._holderPreviewer.setUserInstructions();
        }
      }
    } else {
      if (this._state === WiredMenuInspectionTab.STATE_DISPLAYING) {
        if (isFurni) {
          this._holderPreviewer.setFurniByObjectId(this._data.objectId);
        } else {
          if (isUser) {
            this._holderPreviewer.setPreviewByUserIndex(this._data.userIndex);
          }
        }
      }
    }
  }
  onHighlightWiredsClicked = __name((event) => {
    this._highlighter.clear();
    if (
      this._highlightingForFurni === -1 &&
      this._data != null &&
      this._data.configuredInWireds != null &&
      this._data.configuredInWireds.length > 0
    ) {
      for (let wired of this._data.configuredInWireds) this._highlighter.highlightObject(wired, null);
      this._highlightingForFurni = this._data.objectId;
    } else this._highlightingForFurni = -1;
  }, "onHighlightWiredsClicked");
  onDataChanged(previousData, currentData) {
    if (currentData == null) {
      this.clearHighlights();
    }
    if (
      currentData != null &&
      this._highlightingForFurni !== -1 &&
      (currentData.type !== WiredObjectInspectionData.INSPECTION_TYPE_FURNI ||
        currentData.objectId !== this._highlightingForFurni)
    ) {
      this.clearHighlights();
    }
    if (
      previousData == null ||
      currentData == null ||
      previousData.type !== currentData.type ||
      previousData.objectId !== currentData.objectId ||
      previousData.userIndex !== currentData.userIndex
    ) {
      this.createVariableBubble.visible = false;
    }
  }
  clearHighlights() {
    this._highlighter.clear();
    this._highlightingForFurni = -1;
  }
  updateTableUI() {
    if (this._state === WiredMenuInspectionTab.STATE_NOTHING) {
      this._variableValuesTableView.clear();
      RoomEventsUtil.disableSection(this.variableValuesTableContainer);
    } else if (this._state === WiredMenuInspectionTab.STATE_DISPLAYING) {
      if (!this.variableValuesTableContainer.isEnabled()) {
        RoomEventsUtil.disableSection(this.variableValuesTableContainer, false);
      }
      let variableValues = this._data.variableValues;
      let variables = [];
      for (let variableId of variableValues.getKeys()) {
        let variable = this._variablesById[variableId];
        if (variable != null) {
          variables.push(variable);
        }
      }
      RoomEventsUtil.sortVariables(variables);
      let highlightChanges =
        this.getObjectIdForType() === this._previousObjectId && this._data.type === this._previousDataType;
      let tableObjects = [];
      for (let variable of variables)
        if (!variable.isInvisible) {
          tableObjects.push(
            new VariableValueTableObject(
              variable,
              variableValues.getValue(variable.variableId),
              this.controller.hasWritePermission,
              highlightChanges,
              this.localization,
            ),
          );
        }
      this._variableValuesTableView.setObjects(tableObjects);
      this._previousObjectId = this.getObjectIdForType();
      this._previousDataType = this._data.type;
    }
    this.updateButtonsUI();
  }
  updateButtonsUI() {
    let canDelete = false;
    let canAdd = false;
    if (this.controller.hasWritePermission) {
      let selected = this._variableValuesTableView.selected;
      if (this._data != null && this._data.type !== VariableExtraSourceTypes.GLOBAL_SOURCE) {
        if (selected != null && selected.variable != null && selected.variable.canCreateAndDelete) {
          canDelete = true;
        }
        canAdd = true;
      }
    }
    RoomEventsUtil.disableSection(this.deleteVariableButton, !canDelete);
    RoomEventsUtil.disableSection(this.addVariableButton, !canAdd);
  }
  onRowSelected = __name((selected) => {
    this.updateButtonsUI();
    if (selected == null && this._removedVariable !== -1) {
      let objectByIndex = this._variableValuesTableView.getObjectByIndex(this._removedVariable);
      this._variableValuesTableView.trySelect(objectByIndex);
      this._removedVariable = -1;
    }
  }, "onRowSelected");
  onAllVariables = __name((variables) => {
    this._variablesById = Object.create(null);
    for (let variable of variables) this._variablesById[variable.variableId] = variable;
    if (this._state === WiredMenuInspectionTab.STATE_AWAITING_VARIABLES) {
      this._state = WiredMenuInspectionTab.STATE_DISPLAYING;
      this.updateTableUI();
      this.updateLoadingState();
      this.updatePreviewUI();
    }
  }, "onAllVariables");
  onSelectVariableType = __name((type) => {
    this.clearDataAndState();
    this.initializeInterface();
    if (type === VariableExtraSourceTypes.GLOBAL_SOURCE) {
      this._state = WiredMenuInspectionTab.STATE_FETCHING_HOLDING_VARIABLES;
      this.requestVariablesForObject(type, 0);
      this.updateLoadingState();
    }
    this.updatePreviewUI();
    this.updateButtonsUI();
  }, "onSelectVariableType");
  requestVariablesForObject(type, objectId) {
    this._lastDataRequestTime = getTimer();
    this.controller.send(new WiredGetVariablesForObjectMessageComposer(type, objectId));
  }
  onChangeCreateVariable = __name((variable) => {
    RoomEventsUtil.disableSection(this.valueSettingContainer, variable != null && !variable.hasValue);
    RoomEventsUtil.disableSection(this.createVariableButton, variable == null);
  }, "onChangeCreateVariable");
  variableFilter = __name(
    (variable) =>
      variable.canCreateAndDelete && (this._data == null || !this._data.variableValues.hasKey(variable.variableId)),
    "variableFilter",
  );
  get variableValuesTableContainer() {
    return this.container.findChildByName("variable_values_table_container");
  }
  get typePickerContainer() {
    return this.container.findChildByName("type_picker_container");
  }
  get previewContainer() {
    return this.container.findChildByName("preview_container");
  }
  get pinContainer() {
    return this.container.findChildByName("pin_option_container");
  }
  get pinCheckbox() {
    return this.container.findChildByName("pin_checkbox");
  }
  get highlightWiredButton() {
    return this.container.findChildByName("highlight_wired_btn");
  }
  get deleteVariableButton() {
    return this.container.findChildByName("delete_var_btn");
  }
  get addVariableButton() {
    return this.container.findChildByName("add_var_btn");
  }
  get createVariableBubble() {
    return this.container.findChildByName("create_var_bubble");
  }
  get variablePickerContainer() {
    return this.createVariableBubble.findChildByName("var_picker_container");
  }
  get valueInput() {
    return this.createVariableBubble.findChildByName("value_input");
  }
  get createVariableButton() {
    return this.createVariableBubble.findChildByName("create_var_btn");
  }
  get valueSettingContainer() {
    return this.createVariableBubble.findChildByName("value_setting");
  }
};
