var MyReportStatus = class MyReportStatus {
  constructor(habboHelp) {
    this._habboHelp = habboHelp;
  }
  static {
    __name(this, "MyReportStatus");
  }
  static COLUMN_REPORT_DATE = "report_date";
  static COLUMN_REPORTED_ACCOUNT = "account";
  static COLUMN_REASON = "reason";
  static COLUMN_APPEAL_STATUS = "appeal_status";
  _disposed = false;
  _window = null;
  _tableView = null;
  _shownObject = null;
  _infoPinned = false;
  _statusInfoBubble = null;
  dispose() {
    if (!this._disposed) {
      this._tableView?.dispose();
      this._tableView = null;
      this._window?.dispose();
      this._window = null;
      this._statusInfoBubble?.dispose();
      this._statusInfoBubble = null;
      this._shownObject = null;
      this._infoPinned = false;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  openWindow(myCfhReportStatusMessageEvent) {
    this.dispose();
    this._disposed = false;
    this._window = this._habboHelp?.getXmlWindow("my_reports");
    if (this._window == null) return;
    this._statusInfoBubble = this._window.findChildByName("status_info_bubble");
    if (this._statusInfoBubble != null) {
      this._window.desktop.addChild(this._statusInfoBubble);
      this._statusInfoBubble.visible = false;
      this.appealButton?.addEventListener(WindowMouseEvent.CLICK, this.onClickAppeal);
    }
    this._window.center();
    this._window.procedure = this.windowEventHandler;
    this.createTable();
    let t = ClassUtils.getParserAs(myCfhReportStatusMessageEvent, MyCfhReportStatusMessageParser);
    if (t != null) {
      this.setTableObjects(t?.messages ?? null);
    }
  }
  createTable() {
    if (this._window == null || this._habboHelp?.windowManager == null || this.reportsTableContainer == null) return;
    this._tableView = new TableView(this._habboHelp.windowManager, this.reportsTableContainer);
    let e = [
      new TableColumn(
        MyReportStatus.COLUMN_REPORT_DATE,
        this.localize("report.status.col.report_date"),
        0.26,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        MyReportStatus.COLUMN_REPORTED_ACCOUNT,
        this.localize("report.status.col.reported_account"),
        0.18,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        MyReportStatus.COLUMN_REASON,
        this.localize("report.status.col.reason"),
        0.38,
        TextFieldAutoSize.LEFT,
      ),
      new TableColumn(
        MyReportStatus.COLUMN_APPEAL_STATUS,
        this.localize("report.status.col.appeal_status"),
        0.18,
        TextFieldAutoSize.LEFT,
      ),
    ];
    this._tableView.initialize(e, true, false);
    this._tableView.onRowHoveredCallback = this.onRowHover;
  }
  setTableObjects(e) {
    if (this._tableView == null) return;
    let r = [...(e ?? [])]
      .sort((a, s) => (a.creationTime > s.creationTime ? -1 : a.creationTime < s.creationTime ? 1 : 0))
      .map((a) => new ReportStatusTableObject(this, a));
    this._tableView.setObjects(r);
  }
  localize(e, t) {
    return this._habboHelp?.localization?.getLocalization(e, t ?? e) ?? t ?? e;
  }
  clickInfoButton(reportStatusTableObject) {
    this._infoPinned = !this._infoPinned;
    this.setFocusRow(this._infoPinned ? reportStatusTableObject : null);
  }
  windowEventHandler = __name((e, t) => {
    if (!(this._disposed || this._window == null || e.type !== WindowMouseEvent.CLICK || t == null)) {
      if (t.name === "header_button_close") {
        this.dispose();
      }
    }
  }, "windowEventHandler");
  onRowHover = __name((e) => {
    if (e != null && this._shownObject !== e && this._infoPinned) {
      this.setFocusRow(e);
    }
  }, "onRowHover");
  setFocusRow(shownObject) {
    if (shownObject !== this._shownObject) {
      this._shownObject = shownObject;
      if (this._statusInfoBubble != null) {
        this._statusInfoBubble.visible = this._shownObject != null;
        if (this._statusInfoBubble.visible) {
          this.refreshBubbleUI();
          this.relocateBubbleAndFocus();
        }
      }
    }
  }
  refreshBubbleUI() {
    if (this._shownObject == null) return;
    let message = this._shownObject.message;
    let t = message.appealStatus !== CfhReportMessage.APPEAL_STATUS_NONE;
    let r = t ? message.appealResolutionTime !== -1 : message.closeTime !== -1;
    let a = t
      ? r
        ? formatReportStatusDate(message.appealResolutionTime)
        : "-"
      : r
        ? formatReportStatusDate(message.closeTime)
        : "-";
    let s = t ? "report.status.info.appealed" : "report.status.info.reported";
    let o = "";
    if (r) {
      o = message.sanctioned ? "report.status.info.action" : "report.status.info.no_action";
      this.actionDescText.text = this.localize(
        this.getActionExplanation(message.sanctioned, message.sanctionGivenByAutoModeration, message.appealStatus),
      );
    } else {
      o = "report.status.info.sanction_pending";
      this.actionDescText.text = "";
    }
    this.actionText.text = this.localize(o);
    this.createdKeyText.text = this.localize(s);
    this.reportedDateText.text = formatReportStatusDate(t ? message.appealCreationTime : message.creationTime);
    this.decisionDateText.text = a;
    if (message.appealStatus === CfhReportMessage.APPEAL_STATUS_NONE && r && !message.sanctioned) {
      this.appealButton?.enable();
    } else {
      this.appealButton?.disable();
    }
    if (this.sanctionInfoText != null)
      if (message.sanctioned) {
        let property = this._habboHelp?.getProperty("zendesk.url") ?? "";
        this.sanctionInfoText.text =
          this._habboHelp?.localization?.getLocalizationWithParams(
            "report.status.info.sanction_help",
            "",
            "url",
            property,
          ) ?? "";
        this.sanctionInfoText.initializeLinkStyle();
        this.sanctionInfoText.addEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, this.onClickHtmlLink);
      } else this.sanctionInfoText.text = "";
  }
  onClickHtmlLink = __name((e) => {
    if (e instanceof WindowLinkEvent) {
      HabboWebTools.openWebPageAndMinimizeClient(e.link);
    }
  }, "onClickHtmlLink");
  onClickAppeal = __name((e) => {
    if (this._shownObject != null) {
      this._habboHelp?.sendMessage(new AppealCfhMessageComposer(this._shownObject.message.id));
      this.appealButton?.disable();
    }
  }, "onClickAppeal");
  getActionExplanation(e, t, r) {
    return r === CfhReportMessage.APPEAL_STATUS_ACTION
      ? "report.status.info.appeal.action"
      : r === CfhReportMessage.APPEAL_STATUS_NO_ACTION
        ? "report.status.info.appeal.no_action"
        : t
          ? e
            ? "report.status.info.auto_moderated.action"
            : "report.status.info.auto_moderated.no_action"
          : e
            ? "report.status.info.manually_moderated.action"
            : "report.status.info.manually_moderated.no_action";
  }
  relocateBubbleAndFocus() {
    if (this._tableView == null || this._shownObject == null || this._statusInfoBubble == null) return;
    let globalRowRectangle = this._tableView.getGlobalRowRectangle(this._shownObject);
    if (globalRowRectangle != null) {
      this._statusInfoBubble.position = new FlashPoint(
        globalRowRectangle.x + globalRowRectangle.width - 2,
        globalRowRectangle.y + globalRowRectangle.height / 2 - this._statusInfoBubble.height / 2,
      );
      this._statusInfoBubble.activate();
    }
  }
  get reportsTableContainer() {
    return this._window?.findChildByName("reports_table_cont");
  }
  get reportedDateText() {
    return this._statusInfoBubble?.findChildByName("reported_date_txt");
  }
  get decisionDateText() {
    return this._statusInfoBubble?.findChildByName("decision_date_txt");
  }
  get createdKeyText() {
    return this._statusInfoBubble?.findChildByName("created_key_txt");
  }
  get actionText() {
    return this._statusInfoBubble?.findChildByName("action_txt");
  }
  get actionDescText() {
    return this._statusInfoBubble?.findChildByName("action_desc_txt");
  }
  get appealButton() {
    return this._statusInfoBubble?.findChildByName("appeal_button");
  }
  get sanctionInfoText() {
    return this._statusInfoBubble?.findChildByName("sanction_info_txt");
  }
};
