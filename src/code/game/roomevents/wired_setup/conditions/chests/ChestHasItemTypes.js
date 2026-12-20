var ChestHasItemTypes = class extends ChestHasAmount {
  static {
    __name(this, "ChestHasItemTypes");
  }
  get code() {
    return ConditionCodes.CHEST_HAS_ITEM_TYPES;
  }
  furniSelectionTitle(selectionIndex) {
    return selectionIndex === 0
      ? "wiredfurni.params.sources.furni.title.item_types"
      : "wiredfurni.params.sources.furni.title.chests";
  }
  mergedSelections() {
    return [[2, 0]];
  }
};
