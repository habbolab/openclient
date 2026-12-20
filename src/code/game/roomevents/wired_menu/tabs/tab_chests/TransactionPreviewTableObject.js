var TransactionPreviewTableObject = class {
  constructor(chestsTab, transactionInfo) {
    this._chestsTab = chestsTab;
    this._transactionInfo = transactionInfo;
  }
  static {
    __name(this, "TransactionPreviewTableObject");
  }
  get identifier() {
    return `${this._transactionInfo.transactionId}`;
  }
  getTableCell(e) {
    switch (e) {
      case WiredMenuChestsTab.LOG_COLUMN_TYPE:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this.localize(`transaction.type.${this._transactionInfo.transactionType}`),
        );
      case WiredMenuChestsTab.LOG_COLUMN_USERNAME:
        return new TableCell(
          TableCell.TYPE_LINK,
          this._transactionInfo.userName,
          false,
          true,
          null,
          this.onClickUsername,
        );
      case WiredMenuChestsTab.LOG_COLUMN_DEPOSITS:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this.summarize(this._transactionInfo.depositFurniCount, this._transactionInfo.depositCoinsCount),
        );
      case WiredMenuChestsTab.LOG_COLUMN_WITHDRAWS:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this.summarize(this._transactionInfo.withdrawFurniCount, this._transactionInfo.withdrawCoinsCount),
        );
      default:
        return null;
    }
  }
  isPropertyUpdated(e, t) {
    return false;
  }
  isUpdated(e) {
    return false;
  }
  summarize(e, t) {
    return e <= 0 && t <= 0
      ? "-"
      : e > 0 && t === 0
        ? this.localization.getLocalizationWithParams("wiredmenu.chests.room_logs.only_furni", "", "amount", `${e}`)
        : e === 0 && t > 0
          ? this.localization.getLocalizationWithParams("wiredmenu.chests.room_logs.only_coins", "", "amount", `${t}`)
          : this.localization.getLocalizationWithParams(
              "wiredmenu.chests.room_logs.furni_and_coins",
              "",
              "amount",
              `${e}`,
              "amount2",
              `${t}`,
            );
  }
  onClickUsername = __name(() => {
    this._chestsTab.controller.send(new GetExtendedProfileMessageComposer(this._transactionInfo.userId, true));
  }, "onClickUsername");
  localize(e) {
    return this._chestsTab.controller.localizationManager.getLocalization(`wiredmenu.chests.${e}`);
  }
  get localization() {
    return this._chestsTab.controller.localizationManager;
  }
};
