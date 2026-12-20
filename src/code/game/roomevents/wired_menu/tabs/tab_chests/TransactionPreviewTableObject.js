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
  getTableCell(column) {
    switch (column) {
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
  isPropertyUpdated(object, propertyName) {
    return false;
  }
  isUpdated(object) {
    return false;
  }
  summarize(furniCount, coinsCount) {
    return furniCount <= 0 && coinsCount <= 0
      ? "-"
      : furniCount > 0 && coinsCount === 0
        ? this.localization.getLocalizationWithParams(
            "wiredmenu.chests.room_logs.only_furni",
            "",
            "amount",
            `${furniCount}`,
          )
        : furniCount === 0 && coinsCount > 0
          ? this.localization.getLocalizationWithParams(
              "wiredmenu.chests.room_logs.only_coins",
              "",
              "amount",
              `${coinsCount}`,
            )
          : this.localization.getLocalizationWithParams(
              "wiredmenu.chests.room_logs.furni_and_coins",
              "",
              "amount",
              `${furniCount}`,
              "amount2",
              `${coinsCount}`,
            );
  }
  onClickUsername = __name(() => {
    this._chestsTab.controller.send(new GetExtendedProfileMessageComposer(this._transactionInfo.userId, true));
  }, "onClickUsername");
  localize(key) {
    return this._chestsTab.controller.localizationManager.getLocalization(`wiredmenu.chests.${key}`);
  }
  get localization() {
    return this._chestsTab.controller.localizationManager;
  }
};
