var CraftingInfoStateEnum = class {
  static {
    __name(this, "CraftingInfoStateEnum");
  }
  static DEFAULT_VIEW = 0;
  static MIXER_EMPTY = 1;
  static MIXER_NO_HIT = 2;
  static MIXER_HIT = 3;
  static MIXER_HIT_PLUS_OTHERS = 4;
  static MIXER_OTHERS = 5;
  static RECIPE_EMPTY = 6;
  static RECIPE_INCOMPLETE = 7;
  static RECIPE_COMPLETE = 8;
  static ITEM_NOT_IN_INVENTORY = 9;
  static STATE_CRAFTING_RESULT_OK = 999;
  static STATE_WORKING = 1e3;
};
