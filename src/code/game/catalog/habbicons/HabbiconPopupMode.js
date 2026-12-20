var HabbiconPopupMode = class {
  static {
    __name(this, "HabbiconPopupMode");
  }
  static CLAIM = "claim";
  static PURCHASE = "purchase";
  static ADD_FAVORITE = "add_favorite";
  static REMOVE_FAVORITE = "remove_favorite";
  static INFO = "info";
  static resolve(habbiconEntryModel) {
    return habbiconEntryModel
      ? habbiconEntryModel.favorite
        ? this.REMOVE_FAVORITE
        : habbiconEntryModel.owned
          ? habbiconEntryModel.favorite
            ? this.REMOVE_FAVORITE
            : this.ADD_FAVORITE
          : habbiconEntryModel.claimable
            ? this.CLAIM
            : habbiconEntryModel.isReward || !habbiconEntryModel.purchasable
              ? this.INFO
              : this.PURCHASE
      : this.PURCHASE;
  }
};
