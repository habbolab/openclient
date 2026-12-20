var WiredMenuOverviewTab = class WiredMenuOverviewTab extends WiredMenuDefaultTab {
  static {
    __name(this, "WiredMenuOverviewTab");
  }
  static POLL_MS = 500;
  static MAX_HIGHLIGHTS = 1e3;
  static MAX_HIGHLIGHTS_WITH_VALUE = 400;
  static MAX_TEXT_CONNECTIONS = 400;
  static LIST_COLUMN_NAME = "variable";
  static PROPERTIES_COLUMN_PROPERTY = "property";
  static PROPERTIES_COLUMN_VALUE = "value";
  static TEXTS_COLUMN_VALUE = "value";
  static TEXTS_COLUMN_TEXT = "text";
  _variableListTableView;
  _propertiesTableView;
  _textsTableView;
  _typePicker;
  _highlighter;
  _highlightEnabled = false;
  _lastDataRequestTime = 0;
  _lastHoldersRequestTime = 0;
  _allVariables = null;
  _pendingFocusVariable = null;
  _jumpToVariable = null;
  constructor(wiredMenuController, container) {
    super(wiredMenuController, container);
    this._highlighter = new VariableHoldersHighlighter(wiredMenuController.roomEvents);
    this._variableListTableView = new TableView(wiredMenuController.windowManager, this.variableListContainer);
    this._propertiesTableView = new TableView(wiredMenuController.windowManager, this.propertiesTableContainer);
    this._textsTableView = new TableView(wiredMenuController.windowManager, this.textsTableContainer);
    this._typePicker = new VariableTypePicker(this.typePickerContainer, this.onSelectVariableType);
    this.createVariableList();
    this.createPropertiesTable();
    this.createTextTable();
    this.addMessageEvent(new WiredAllVariableHoldersEvent((event) => this.onAllVariableHolders(event)));
    this.highlightHoldersButton.addEventListener(WindowMouseEvent.CLICK, this.onHighlightClick);
    this.manageButton.addEventListener(WindowMouseEvent.CLICK, this.onManageClick);
    this.deleteButton.addEventListener(WindowMouseEvent.CLICK, this.onDeleteClick);
  }
  startViewing() {
    super.startViewing();
    this.clearData();
    this.updateLoadingState();
    this.requestData();
  }
  isDataReady() {
    return this._allVariables != null;
  }
  initializeInterface() {
    if (this._pendingFocusVariable != null) {
      this.findFocusVariable(this._pendingFocusVariable);
      this._pendingFocusVariable = null;
    }
    this.updateVariableListUI();
    this.updatePropertiesTableUI();
    this.updateTextTableUI();
    this.updateButtonsUI();
  }
  update(deltaTime) {
    if (!this.isViewing) return;
    this._typePicker.update(deltaTime);
    let timer = getTimer();
    if (this._lastDataRequestTime < timer - WiredMenuOverviewTab.POLL_MS) {
      this.requestData();
    }
    if (
      this.canHighlightCurrentVariable &&
      this._highlightEnabled &&
      this._lastHoldersRequestTime < timer - WiredMenuOverviewTab.POLL_MS
    ) {
      this.requestHolders();
    }
    this._highlighter.update(deltaTime);
  }
  stopViewing() {
    super.stopViewing();
    if (this._highlightEnabled) {
      this._highlighter.clear();
    }
  }
  jumpToVariableByName(pendingFocusVariable) {
    if (this.isDataReady()) {
      this.findFocusVariable(pendingFocusVariable);
      this.initializeInterface();
    } else {
      this._pendingFocusVariable = pendingFocusVariable;
    }
  }
  dispose() {
    if (!this.disposed) {
      this.highlightHoldersButton.removeEventListener(WindowMouseEvent.CLICK, this.onHighlightClick);
      this.manageButton.removeEventListener(WindowMouseEvent.CLICK, this.onManageClick);
      this.deleteButton?.removeEventListener(WindowMouseEvent.CLICK, this.onDeleteClick);
      this.controller.variablesSynchronizer.removeListener(this.onAllVariables);
      this._typePicker.dispose();
      this._variableListTableView.dispose();
      this._propertiesTableView.dispose();
      this._textsTableView.dispose();
      this._allVariables = null;
      this._highlighter.dispose();
      super.dispose();
    }
  }
  createVariableList() {
    this._variableListTableView.initialize(
      [new TableColumn(WiredMenuOverviewTab.LIST_COLUMN_NAME, "", 1, TextFieldAutoSize.LEFT)],
      false,
    );
    this._variableListTableView.onRowSelectedCallback = this.onSelectVariable;
  }
  createPropertiesTable() {
    this._propertiesTableView.initialize([
      new TableColumn(
        WiredMenuOverviewTab.PROPERTIES_COLUMN_PROPERTY,
        this.loc("wiredmenu.variable_overview.properties.column.property"),
        0.52,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        WiredMenuOverviewTab.PROPERTIES_COLUMN_VALUE,
        this.loc("wiredmenu.variable_overview.properties.column.value"),
        0.48,
        TextFieldAutoSize.LEFT,
      ),
    ]);
  }
  createTextTable() {
    this._textsTableView.initialize([
      new TableColumn(
        WiredMenuOverviewTab.TEXTS_COLUMN_VALUE,
        this.loc("wiredmenu.variable_overview.text.column.value"),
        0.2,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        WiredMenuOverviewTab.TEXTS_COLUMN_TEXT,
        this.loc("wiredmenu.variable_overview.text.column.text"),
        0.8,
        TextFieldAutoSize.RIGHT,
      ),
    ]);
  }
  clearData() {
    this._allVariables = null;
  }
  requestData() {
    this._lastDataRequestTime = getTimer();
    this.controller.variablesSynchronizer.getAllVariables(this.onAllVariables);
  }
  requestHolders() {
    this._lastHoldersRequestTime = getTimer();
    this.controller.send(new WiredGetAllVariableHoldersMessageComposer(this.selectedVariableId));
  }
  onAllVariables = __name((allVariables) => {
    this._allVariables = allVariables;
    if (this.isLoading) {
      this.updateLoadingState();
    } else {
      this.initializeInterface();
    }
  }, "onAllVariables");
  onAllVariableHolders(wiredAllVariableHoldersEvent) {
    if (!this._highlightEnabled || !this.isViewing) return;
    let variableInfoAndHolders = wiredAllVariableHoldersEvent.getParser().variableInfoAndHolders;
    if (variableInfoAndHolders == null) return;
    let holders = variableInfoAndHolders.holders;
    let variable = variableInfoAndHolders.variable;
    if (variable.variableId !== this.selectedVariableId) return;
    if (
      (!variable.hasValue && holders.length > WiredMenuOverviewTab.MAX_HIGHLIGHTS) ||
      (variable.hasValue && holders.length > WiredMenuOverviewTab.MAX_HIGHLIGHTS_WITH_VALUE)
    ) {
      this.controller.roomEvents.notifications.addItem(
        this.loc("wiredmenu.variable_overview.highlight.error.too_many"),
        NotificationType.INFO,
        "icon_wired_notification_png",
      );
      this.stopHighlight();
      return;
    }
    let furniHolderIds = new Set();
    let userHolderIds = new Set();
    for (let holder of holders) this.highlightHolder(variable, holder, furniHolderIds, userHolderIds);
    this._highlighter.removeRemovedHolders(furniHolderIds, userHolderIds);
  }
  highlightHolder(variable, holder, furniHolderIds, userHolderIds) {
    let objectId = holder.objectId;
    let value = variable.hasValue ? holder.value : Number.NaN;
    if (variable.variableTarget === WiredVariableTarget.FURNI) {
      this._highlighter.highlightObject(objectId, RoomEventsUtil.variableValueWithString(variable, value));
      furniHolderIds.add(objectId);
    } else {
      if (variable.variableTarget === WiredVariableTarget.USER) {
        this._highlighter.highlightUser(objectId, RoomEventsUtil.variableValueWithString(variable, value));
        userHolderIds.add(objectId);
      }
    }
  }
  get selectedVariableId() {
    let selectedVariable = this.selectedVariable;
    return selectedVariable == null ? WiredVariable.NO_VARIABLE_ID : selectedVariable.variableId;
  }
  get selectedVariable() {
    return this._variableListTableView.selected == null ? null : this._variableListTableView.selected.variable;
  }
  updateVariableListUI() {
    let selected = this._variableListTableView.selected;
    let tableObjects = [];
    let jumpToObject = null;
    for (let variable of this._allVariables ?? []) {
      if (variable.isInvisible || variable.variableTarget !== this._typePicker.selectedType) continue;
      let variableTableObject = new VariableTableObject(variable, this.controller.roomEvents);
      if (variable === this._jumpToVariable) {
        jumpToObject = variableTableObject;
      }
      tableObjects.push(variableTableObject);
    }
    this._variableListTableView.setObjects(tableObjects);
    if (jumpToObject != null) {
      this._variableListTableView.trySelect(jumpToObject);
    } else {
      if (selected == null && tableObjects.length > 0) {
        this._variableListTableView.trySelect(tableObjects[0] ?? null);
      } else {
        if (selected != null && this._variableListTableView.selected == null) {
          this._variableListTableView.trySelect(tableObjects[0] ?? null);
        }
      }
    }
    this._jumpToVariable = null;
  }
  updateButtonsUI() {
    RoomEventsUtil.disableSection(this.highlightHoldersButton, !this.canHighlightCurrentVariable);
    RoomEventsUtil.disableSection(this.manageButton, !this.canManageCurrentVariable);
    RoomEventsUtil.disableSection(this.deleteButton, !this.canDeleteCurrentVariable);
  }
  onSelectVariable = __name((selectedObject) => {
    this._textsTableView.resetScrollingNextUpdate();
    this.updatePropertiesTableUI();
    this.updateTextTableUI();
    if (this._highlightEnabled) {
      this._highlighter.clear();
      if (this.canHighlightCurrentVariable) {
        this.requestHolders();
      }
    }
    this.updateButtonsUI();
  }, "onSelectVariable");
  get canHighlightCurrentVariable() {
    let selectedVariable = this.getSelectedVariable();
    return (
      selectedVariable != null &&
      !selectedVariable.requiresExecutionContext &&
      selectedVariable.variableType !== WiredVariableType.INTERNAL &&
      (selectedVariable.variableTarget === WiredVariableTarget.USER ||
        selectedVariable.variableTarget === WiredVariableTarget.FURNI)
    );
  }
  get canManageCurrentVariable() {
    let selectedVariable = this.getSelectedVariable();
    return (
      selectedVariable != null &&
      !selectedVariable.requiresExecutionContext &&
      selectedVariable.variableTarget === WiredVariableTarget.USER &&
      selectedVariable.isPersisted
    );
  }
  get canDeleteCurrentVariable() {
    if (!this.controller.hasWritePermission) return false;
    let selectedVariable = this.getSelectedVariable();
    return (
      selectedVariable != null &&
      selectedVariable.canCreateAndDelete &&
      selectedVariable.isPersisted &&
      (selectedVariable.variableTarget === WiredVariableTarget.FURNI ||
        selectedVariable.variableTarget === WiredVariableTarget.USER) &&
      selectedVariable.variableType === WiredVariableType.VARIABLE_TYPE_CUSTOM
    );
  }
  onHighlightClick = __name((event) => {
    if (this._highlightEnabled) {
      this.stopHighlight();
    } else {
      this.startHighlight();
    }
  }, "onHighlightClick");
  onManageClick = __name((event) => {
    let selectedVariable = this.getSelectedVariable();
    if (!(selectedVariable == null || !this.canManageCurrentVariable)) {
      this.controller.send(
        new WiredGetVariableOwnersPageComposer(
          selectedVariable.variableId,
          1,
          VariableManagementConfig.PAGE_SIZE,
          0,
          -1,
        ),
      );
    }
  }, "onManageClick");
  onDeleteClick = __name((event) => {
    if (!this.canDeleteCurrentVariable) return;
    let confirmDialog = this.controller.windowManager.confirm(
      "${wiredmenu.variable_overview.delete_all.title}",
      "${wiredmenu.variable_overview.delete_all.desc}",
      0,
      this.onDeleteConfirmed,
    );
    if (confirmDialog != null) {
      confirmDialog.titleBarColor = 13909337;
    }
  }, "onDeleteClick");
  onDeleteConfirmed = __name((confirmDialog, event) => {
    confirmDialog.dispose();
    !(event.type !== WindowEvent.WINDOW_EVENT_OK || !this.canDeleteCurrentVariable) &&
      (this.stopHighlight(),
      this.controller.send(new WiredDeleteAllVariableHoldersMessageComposer(this.getSelectedVariable().variableId)));
  }, "onDeleteConfirmed");
  startHighlight() {
    this._highlightEnabled = true;
    this.highlightHoldersButton.caption = this.loc("wiredmenu.variable_overview.unhighlight_holders");
    this.requestHolders();
  }
  stopHighlight() {
    this._highlightEnabled = false;
    this.highlightHoldersButton.caption = this.loc("wiredmenu.variable_overview.highlight_holders");
    this._highlighter.clear();
  }
  onSelectVariableType = __name((variableType) => {
    this._variableListTableView.resetScrollingNextUpdate();
    this.initializeInterface();
  }, "onSelectVariableType");
  updatePropertiesTableUI() {
    let selectedVariable = this.getSelectedVariable();
    if (selectedVariable == null) {
      this._propertiesTableView.clear();
      return;
    }
    let propertyObjects = [
      new PropertyTableObject("name", selectedVariable.variableName, this.localization, true),
      new PropertyTableObject("type", this.getTypeString(selectedVariable), this.localization),
      new PropertyTableObject("target", this.getTargetString(selectedVariable), this.localization),
      new PropertyTableObject("availability", this.getAvailabilityString(selectedVariable), this.localization),
      new PropertyTableObject("has_value", selectedVariable.hasValue, this.localization),
      new PropertyTableObject("can_write_to", selectedVariable.canWriteValue, this.localization),
      new PropertyTableObject("can_create_delete", selectedVariable.canCreateAndDelete, this.localization),
      new PropertyTableObject("can_intercept", selectedVariable.canInterceptChanges, this.localization),
      new PropertyTableObject("is_always_available", selectedVariable.alwaysAvailable, this.localization),
      new PropertyTableObject("can_read_creation_time", selectedVariable.canReadCreationTime, this.localization),
      new PropertyTableObject("can_read_last_update_time", selectedVariable.canReadLastUpdateTime, this.localization),
      new PropertyTableObject("is_text_connected", selectedVariable.hasTextConnector, this.localization),
    ];
    this._propertiesTableView.setObjects(propertyObjects);
  }
  getTypeString(wiredVariable) {
    return this.loc(`wiredfurni.params.variables.idtype.${wiredVariable.variableType}`);
  }
  getTargetString(wiredVariable) {
    switch (wiredVariable.variableTarget) {
      case WiredVariableTarget.FURNI:
        return this.loc("wiredfurni.params.sourcetype.furni");
      case WiredVariableTarget.USER:
        return this.loc("wiredfurni.params.sourcetype.users");
      case VariableExtraSourceTypes.GLOBAL_SOURCE:
        return this.loc("wiredfurni.params.sourcetype.global");
      case VariableExtraSourceTypes.CONTEXT_SOURCE:
        return this.loc("wiredfurni.params.sourcetype.context");
      default:
        return "";
    }
  }
  getAvailabilityString(wiredVariable) {
    return this.localization.getLocalization(
      `wiredfurni.params.variables.availability.${wiredVariable.availabilityType}`,
      this.loc("wiredfurni.params.variables.availability.misc"),
    );
  }
  updateTextTableUI() {
    let selectedVariable = this.getSelectedVariable();
    if (selectedVariable == null || !selectedVariable.hasTextConnector) {
      this._textsTableView.clear();
      RoomEventsUtil.disableSection(this.textsTableContainer);
      return;
    }
    if (!this.textsTableContainer.isEnabled()) {
      RoomEventsUtil.disableSection(this.textsTableContainer, false);
    }
    let textConnector = selectedVariable.textConnector;
    let keys = textConnector
      .getKeys()
      .slice()
      .sort((first, second) => first - second);
    let textObjects = [];
    if (keys.length <= WiredMenuOverviewTab.MAX_TEXT_CONNECTIONS)
      for (let key of keys) textObjects.push(new TextTableObject(String(key), textConnector.getValue(key)));
    if (selectedVariable.hasTextConnectorFallback) {
      textObjects.push(new TextTableObject("_", selectedVariable.textConnectorFallback));
    }
    this._textsTableView.setObjects(textObjects);
  }
  getSelectedVariable() {
    let selected = this._variableListTableView.selected;
    return selected == null ? null : selected.variable;
  }
  findFocusVariable(name) {
    let variableByNameOrPrefix = this.getVariableByNameOrPrefix(name);
    if (variableByNameOrPrefix != null) {
      this._typePicker.selectedType = variableByNameOrPrefix.variableTarget;
      this._jumpToVariable = variableByNameOrPrefix;
    }
  }
  getVariableByNameOrPrefix(name) {
    let prefixMatch = null;
    for (let variable of this._allVariables ?? [])
      if (!variable.isInvisible) {
        if (variable.variableName === name) return variable;
        if (prefixMatch == null && variable.variableName.indexOf(`${name}.`) === 0) {
          prefixMatch = variable;
        }
      }
    return prefixMatch;
  }
  get variableListContainer() {
    return this.container.findChildByName("variable_list_container");
  }
  get propertiesTableContainer() {
    return this.container.findChildByName("variable_properties_table_container");
  }
  get textsTableContainer() {
    return this.container.findChildByName("variable_texts_table_container");
  }
  get highlightHoldersButton() {
    return this.container.findChildByName("highlight_holders_button");
  }
  get manageButton() {
    return this.container.findChildByName("manage_button");
  }
  get deleteButton() {
    return this.container.findChildByName("delete_button");
  }
  get typePickerContainer() {
    return this.container.findChildByName("type_picker_container");
  }
};
