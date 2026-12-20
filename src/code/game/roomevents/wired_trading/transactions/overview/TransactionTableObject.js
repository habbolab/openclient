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
  getTableCell(column) {
    switch (column) {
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
  isPropertyUpdated(propertyName, value) {
    return false;
  }
  isUpdated(other) {
    return false;
  }
  onClickUsername = __name(() => {
    this._controller.send(new GetExtendedProfileMessageComposer(this._transactionInfo.userId, true));
  }, "onClickUsername");
  onClickDetails = __name(() => {
    this._controller.send(new WiredTransactionGetLogDetailsMessageComposer(this._transactionInfo.transactionId));
  }, "onClickDetails");
  localize(key) {
    return this.localization.getLocalization(key);
  }
  summarize(furniCount, coinsCount) {
    return furniCount <= 0 && coinsCount <= 0
      ? "-"
      : furniCount > 0 && coinsCount === 0
        ? this.localization.getLocalizationWithParams("wiredchests.logs.only_furni", "", "amount", `${furniCount}`)
        : furniCount === 0 && coinsCount > 0
          ? this.localization.getLocalizationWithParams("wiredchests.logs.only_coins", "", "amount", `${coinsCount}`)
          : this.localization.getLocalizationWithParams(
              "wiredchests.logs.furni_and_coins",
              "",
              "amount",
              `${furniCount}`,
              "amount2",
              `${coinsCount}`,
            );
  }
  get localization() {
    return this._controller.localizationManager;
  }
};
