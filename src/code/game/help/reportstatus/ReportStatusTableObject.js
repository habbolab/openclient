var ReportStatusTableObject = class {
  constructor(myReportStatus, message) {
    this._myReportStatus = myReportStatus;
    this._message = message;
    this._reportedUserDisplay = this.getReportedUserDeleted(this._message.reportedAccountName);
  }
  static {
    __name(this, "ReportStatusTableObject");
  }
  _reportedUserDisplay;
  get identifier() {
    return String(this._message.id);
  }
  isPropertyUpdated(e, t) {
    return true;
  }
  isUpdated(e) {
    return true;
  }
  getTableCell(e) {
    switch (e) {
      case MyReportStatus.COLUMN_REPORT_DATE:
        return new TableCell(TableCell.TYPE_TEXT, formatReportDate(this._message.creationTime));
      case MyReportStatus.COLUMN_REPORTED_ACCOUNT:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this._reportedUserDisplay.userName,
          false,
          false,
          null,
          null,
          false,
          null,
          this._reportedUserDisplay.textColor,
        );
      case MyReportStatus.COLUMN_REASON:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this._myReportStatus.localize(`help.cfh.topic.${this._message.userCategory}`),
        );
      case MyReportStatus.COLUMN_APPEAL_STATUS: {
        let tableCell = new TableCell(TableCell.TYPE_TEXT, this.statusText);
        if (!this._reportedUserDisplay.deleted) {
          tableCell.setExtraBtn("icons_info_grey", this.onExtraClick);
        }
        return tableCell;
      }
      default:
        return new TableCell(TableCell.TYPE_TEXT, "");
    }
  }
  get message() {
    return this._message;
  }
  onExtraClick = __name(() => {
    this._myReportStatus.clickInfoButton(this);
  }, "onExtraClick");
  get statusText() {
    return this._message.appealStatus === CfhReportMessage.STATUS_PENDING
      ? this._myReportStatus.localize("report.status.state.appealed")
      : this._message.closeTime !== -1
        ? this._myReportStatus.localize("report.status.state.decided")
        : this._myReportStatus.localize("report.status.state.pending");
  }
  getReportedUserDeleted(e) {
    let t = e == null || e === "";
    return {
      deleted: t,
      userName: t ? this._myReportStatus.localize("report.status.deleted", "Deleted") : e,
      textColor: t ? 13762560 : 0,
    };
  }
};
