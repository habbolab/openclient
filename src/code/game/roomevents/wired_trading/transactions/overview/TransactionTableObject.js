var TransactionTableObject = class {
  constructor(controller, transactionInfo) {
    this._controller = controller;
    this._transactionInfo = transactionInfo;
  }
  static {
    __name(this, "TransactionTableObject");
  }
  get identifier() {
    return `${this._transactionInfo.transactionId}`;
  }
  getTableCell(e) {
    switch (e) {
      case WiredTransactionLogsView.LOG_COLUMN_TYPE:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this.localize(`wired_transactions.type.${this._transactionInfo.transactionType}`),
        );
      case WiredTransactionLogsView.LOG_COLUMN_TIMESTAMP:
        return new TableCell(TableCell.TYPE_TEXT, this._transactionInfo.readableTimestamp);
      case WiredTransactionLogsView.LOG_COLUMN_USERNAME:
        return new TableCell(
          TableCell.TYPE_LINK,
          this._transactionInfo.userName,
          false,
          true,
          null,
          this.onClickUsername,
        );
      case WiredTransactionLogsView.LOG_COLUMN_DEPOSITS:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this.summarize(this._transactionInfo.depositFurniCount, this._transactionInfo.depositCoinsCount),
        );
      case WiredTransactionLogsView.LOG_COLUMN_WITHDRAWS:
        return new TableCell(
          TableCell.TYPE_TEXT,
          this.summarize(this._transactionInfo.withdrawFurniCount, this._transactionInfo.withdrawCoinsCount),
        );
      case WiredTransactionLogsView.LOG_COLUMN_CHESTS:
        return new TableCell(TableCell.TYPE_TEXT, `${this._transactionInfo.chestCount}`);
      case WiredTransactionLogsView.LOG_COLUMN_DETAILS:
        return new TableCell(
          TableCell.TYPE_LINK,
          this.localize("wiredchests.logs.details_text"),
          false,
          false,
          null,
          this.onClickDetails,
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
  onClickUsername = __name(() => {
    this._controller.send(new GetExtendedProfileMessageComposer(this._transactionInfo.userId, true));
  }, "onClickUsername");
  onClickDetails = __name(() => {
    this._controller.send(new WiredTransactionGetLogDetailsMessageComposer(this._transactionInfo.transactionId));
  }, "onClickDetails");
  localize(e) {
    return this.localization.getLocalization(e);
  }
  summarize(e, t) {
    return e <= 0 && t <= 0
      ? "-"
      : e > 0 && t === 0
        ? this.localization.getLocalizationWithParams("wiredchests.logs.only_furni", "", "amount", `${e}`)
        : e === 0 && t > 0
          ? this.localization.getLocalizationWithParams("wiredchests.logs.only_coins", "", "amount", `${t}`)
          : this.localization.getLocalizationWithParams(
              "wiredchests.logs.furni_and_coins",
              "",
              "amount",
              `${e}`,
              "amount2",
              `${t}`,
            );
  }
  get localization() {
    return this._controller.localizationManager;
  }
};
