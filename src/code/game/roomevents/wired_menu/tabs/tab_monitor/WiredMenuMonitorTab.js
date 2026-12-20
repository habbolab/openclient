var WiredMenuMonitorTab = class WiredMenuMonitorTab extends WiredMenuDefaultTab {
  static {
    __name(this, "WiredMenuMonitorTab");
  }
  static POLL_MONITOR_MS = 500;
  static CLEAR_LOGS_TIMEOUT = 4e3;
  static COLOR_RED = "ff5733";
  static COLOR_ORANGE = "BD7800";
  static COLOR_GREEN = "008000";
  static THRESHOLD_USAGE_1 = 0.3;
  static THRESHOLD_USAGE_2 = 0.7;
  static THRESHOLD_FURNI_1 = 0.6;
  static THRESHOLD_FURNI_2 = 0.85;
  static THRESHOLD_VARS_1 = 0.5;
  static THRESHOLD_VARS_2 = 0.8;
  static LOG_COLUMN_TYPE = "type";
  static LOG_COLUMN_CATEGORY = "category";
  static LOG_COLUMN_QUANTITY = "quantity";
  static LOG_COLUMN_LATEST = "latest";
  _logTableView;
  _lastDataRequestTime = 0;
  _errorInfoView = null;
  _lastClearLogsTime = 0;
  _errorData = null;
  _roomStats = null;
  constructor(wiredMenuController, container) {
    super(wiredMenuController, container);
    this.createLogTable();
    this.addMessageEvent(new WiredRoomStatsEvent((event) => this.onRoomStatsEvent(event)));
    this.addMessageEvent(new WiredErrorLogsEvent((event) => this.onErrorLogsEvent(event)));
    this.clearButton.addEventListener(WindowMouseEvent.CLICK, this.onClearButtonClicked);
    this.logOverviewButton.addEventListener(WindowMouseEvent.CLICK, this.onLogOverviewButtonClicked);
    this.monitorImage2.addEventListener(WindowMouseEvent.CLICK, this.onClickMonitor);
  }
  startViewing() {
    super.startViewing();
    this.clearData();
    this.updateLoadingState();
    this.requestData();
  }
  permissionsUpdated() {
    this.updateButtonsUI();
  }
  update(deltaTime) {
    if (!this.isViewing) return;
    let timer = getTimer();
    if (this._lastDataRequestTime < timer - WiredMenuMonitorTab.POLL_MONITOR_MS) {
      this.requestData();
    }
  }
  onErrorLinkClicked(wiredErrorData) {
    if (this._errorInfoView == null) {
      this._errorInfoView = new WiredErrorInfoView(this.controller);
    }
    this._errorInfoView.initialize(wiredErrorData);
    this._errorInfoView.show();
  }
  dispose() {
    if (!this.disposed) {
      this._errorInfoView?.dispose();
      this._errorInfoView = null;
      this._logTableView.dispose();
      this._errorData = null;
      this._roomStats = null;
      super.dispose();
    }
  }
  isDataReady() {
    return this._errorData != null && this._roomStats != null;
  }
  initializeInterface() {
    this.updateRoomStatsUI();
    this.updateErrorLogsUI();
    this.updateButtonsUI();
    this.updateImageUI();
  }
  createLogTable() {
    this._logTableView = new TableView(this.controller.windowManager, this.logTableContainer);
    let columns = [
      new TableColumn(WiredMenuMonitorTab.LOG_COLUMN_TYPE, this.loc("wiredmenu.monitor.column.type"), 0.33),
      new TableColumn(WiredMenuMonitorTab.LOG_COLUMN_CATEGORY, this.loc("wiredmenu.monitor.column.category"), 0.22),
      new TableColumn(WiredMenuMonitorTab.LOG_COLUMN_QUANTITY, this.loc("wiredmenu.monitor.column.occurrences"), 0.15),
      new TableColumn(WiredMenuMonitorTab.LOG_COLUMN_LATEST, this.loc("wiredmenu.monitor.column.latest"), 0.3),
    ];
    this._logTableView.initialize(columns);
  }
  clearData() {
    this._errorData = null;
    this._roomStats = null;
  }
  requestData() {
    this._lastDataRequestTime = getTimer();
    this.controller.send(new WiredGetRoomStatsMessageComposer());
    this.controller.send(new WiredGetErrorLogsMessageComposer());
  }
  onRoomStatsEvent(wiredRoomStatsEvent) {
    this._roomStats = wiredRoomStatsEvent.getParser().roomStats;
    if (this.isLoading) {
      this.updateLoadingState();
    } else {
      this.updateRoomStatsUI();
      this.updateImageUI();
    }
  }
  onErrorLogsEvent(wiredErrorLogsEvent) {
    this._errorData = wiredErrorLogsEvent.getParser().errors;
    if (this.isLoading) {
      this.updateLoadingState();
    } else {
      this.updateErrorLogsUI();
      this.updateButtonsUI();
      this.updateImageUI();
    }
  }
  onClearButtonClicked = __name((event) => {
    this.clearButton.disable();
    this.controller.send(new WiredClearErrorLogsMessageComposer());
    this._lastClearLogsTime = getTimer();
    globalThis.setTimeout(this.updateButtonsUI, WiredMenuMonitorTab.CLEAR_LOGS_TIMEOUT + 500);
  }, "onClearButtonClicked");
  onLogOverviewButtonClicked = __name((event) => {
    this.controller.roomLogListController.send(
      new WiredGetRoomLogsComposer(1, WiredRoomLogsConfig.PAGE_SIZE, -1, -1, ""),
    );
  }, "onLogOverviewButtonClicked");
  updateRoomStatsUI() {
    this.statWiredUsageHtml.caption = this.localization.getLocalizationWithParams(
      "wiredmenu.monitor.statistics.usage",
      "",
      "color",
      this.usageStatColor,
      "amount",
      this._roomStats.executionCost.toFixed(0),
      "limit",
      this._roomStats.executionCostCap.toFixed(0),
    );
    this.statHeavyHtml.caption = this.localization.getLocalizationWithParams(
      "wiredmenu.monitor.statistics.is_heavy",
      "",
      "color",
      this._roomStats.isHeavy ? WiredMenuMonitorTab.COLOR_ORANGE : WiredMenuMonitorTab.COLOR_GREEN,
      "bool",
      this._roomStats.isHeavy
        ? this.localization.getLocalization("wiredmenu.bool.yes")
        : this.localization.getLocalization("wiredmenu.bool.no"),
    );
    this.statFloorCountHtml.caption = this.localization.getLocalizationWithParams(
      "wiredmenu.monitor.statistics.floorfurni",
      "",
      "color",
      this.floorItemStatColor,
      "amount",
      String(this._roomStats.floorItemCount),
      "limit",
      String(this._roomStats.floorItemCap),
    );
    this.statWallCountHtml.caption = this.localization.getLocalizationWithParams(
      "wiredmenu.monitor.statistics.wallfurni",
      "",
      "color",
      this.wallItemStatColor,
      "amount",
      String(this._roomStats.wallItemCount),
      "limit",
      String(this._roomStats.wallItemCap),
    );
    this.statPermFurniVarsHtml.caption = this.localization.getLocalizationWithParams(
      "wiredmenu.monitor.statistics.perm_furni_vars",
      "",
      "color",
      this.varLimitColor(this._roomStats.permanentFurniVariables, this._roomStats.maxPermanentFurniVariables),
      "amount",
      String(this._roomStats.permanentFurniVariables),
      "limit",
      String(this._roomStats.maxPermanentFurniVariables),
    );
    this.statPermUserVarsHtml.caption = this.localization.getLocalizationWithParams(
      "wiredmenu.monitor.statistics.perm_user_vars",
      "",
      "color",
      this.varLimitColor(this._roomStats.permanentUserVariables, this._roomStats.maxPermanentUserVariables),
      "amount",
      String(this._roomStats.permanentUserVariables),
      "limit",
      String(this._roomStats.maxPermanentUserVariables),
    );
    this.statPermGlobalVarsHtml.caption = this.localization.getLocalizationWithParams(
      "wiredmenu.monitor.statistics.perm_global_vars",
      "",
      "color",
      this.varLimitColor(this._roomStats.permanentGlobalVariables, this._roomStats.maxPermanentGlobalVariables),
      "amount",
      String(this._roomStats.permanentGlobalVariables),
      "limit",
      String(this._roomStats.maxPermanentGlobalVariables),
    );
  }
  updateErrorLogsUI() {
    let tableObjects = [];
    for (let errorData of this._errorData ?? [])
      tableObjects.push(new ErrorDataTableObject(this, errorData, this.localization));
    this._logTableView.setObjects(tableObjects);
  }
  updateImageUI() {
    let isFrankPanicking = this.isFrankPanicking;
    this.monitorImage1.visible = !isFrankPanicking;
    this.monitorImage2.visible = isFrankPanicking;
  }
  updateButtonsUI = __name(() => {
    RoomEventsUtil.disableSection(this.logOverviewButton, !this.controller.hasReadPermission);
    let isClearCooldown = getTimer() < this._lastClearLogsTime + WiredMenuMonitorTab.CLEAR_LOGS_TIMEOUT;
    RoomEventsUtil.disableSection(this.clearButton, !this.controller.hasWritePermission || isClearCooldown);
  }, "updateButtonsUI");
  get usageStatColor() {
    return WiredMenuMonitorTab.colorize(
      this._roomStats.executionCost,
      0,
      this._roomStats.executionCostCap,
      WiredMenuMonitorTab.THRESHOLD_USAGE_1,
      WiredMenuMonitorTab.THRESHOLD_USAGE_2,
    );
  }
  get floorItemStatColor() {
    return WiredMenuMonitorTab.colorize(
      this._roomStats.floorItemCount,
      0,
      this._roomStats.floorItemCap,
      WiredMenuMonitorTab.THRESHOLD_FURNI_1,
      WiredMenuMonitorTab.THRESHOLD_FURNI_2,
    );
  }
  get wallItemStatColor() {
    return WiredMenuMonitorTab.colorize(
      this._roomStats.wallItemCount,
      0,
      this._roomStats.wallItemCap,
      WiredMenuMonitorTab.THRESHOLD_FURNI_1,
      WiredMenuMonitorTab.THRESHOLD_FURNI_2,
    );
  }
  varLimitColor(count, limit) {
    return WiredMenuMonitorTab.colorize(
      count,
      0,
      limit,
      WiredMenuMonitorTab.THRESHOLD_VARS_1,
      WiredMenuMonitorTab.THRESHOLD_VARS_2,
    );
  }
  get isFrankPanicking() {
    return this._roomStats.isHeavy ||
      this.usageStatColor !== WiredMenuMonitorTab.COLOR_GREEN ||
      this.floorItemStatColor !== WiredMenuMonitorTab.COLOR_GREEN ||
      this.wallItemStatColor !== WiredMenuMonitorTab.COLOR_GREEN
      ? true
      : this.hasErrors;
  }
  get hasErrors() {
    for (let errorData of this._errorData ?? []) if (errorData.throwCount > 0) return true;
    return false;
  }
  onClickMonitor = __name((event) => {
    if (!(event.localX < 14 || event.localX > 61 || event.localY < 45 || event.localY > 107)) {
      this.controller.send(new ProgressTreasureHuntMessageComposer("wf15", event.window.assetUri));
    }
  }, "onClickMonitor");
  static colorize(value, min, max, lowThreshold, highThreshold) {
    let ratio = Number(value - min) / (max - min);
    return ratio < lowThreshold
      ? WiredMenuMonitorTab.COLOR_GREEN
      : ratio < highThreshold
        ? WiredMenuMonitorTab.COLOR_ORANGE
        : WiredMenuMonitorTab.COLOR_RED;
  }
  get statWiredUsageHtml() {
    return this.container.findChildByName("statistics_usage_html");
  }
  get statHeavyHtml() {
    return this.container.findChildByName("statistics_heavy_html");
  }
  get statFloorCountHtml() {
    return this.container.findChildByName("statistics_floorfurni_html");
  }
  get statWallCountHtml() {
    return this.container.findChildByName("statistics_wallfurni_html");
  }
  get statPermFurniVarsHtml() {
    return this.container.findChildByName("statistics_perm_vars_furni_html");
  }
  get statPermUserVarsHtml() {
    return this.container.findChildByName("statistics_perm_vars_user_html");
  }
  get statPermGlobalVarsHtml() {
    return this.container.findChildByName("statistics_perm_vars_global_html");
  }
  get logTableContainer() {
    return this.container.findChildByName("log_table_container");
  }
  get clearButton() {
    return this.container.findChildByName("clear_log_btn");
  }
  get logOverviewButton() {
    return this.container.findChildByName("log_overview_btn");
  }
  get monitorImage1() {
    return this.container.findChildByName("monitor_image_1");
  }
  get monitorImage2() {
    return this.container.findChildByName("monitor_image_2");
  }
};
