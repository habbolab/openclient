var SearchFilterEnum = class SearchFilterEnum {
  static {
    __name(this, "SearchFilterEnum");
  }
  static DEFAULT = 0;
  static OWNER = 1;
  static ROOMNAME = 2;
  static TAG = 3;
  static GROUP = 4;
  static ANYTHING = 5;
  static FILTER_PREFIX = ["", "owner:", "roomname:", "tag:", "group:", ""];
  static filterInInput(input) {
    for (let i = 1; i < SearchFilterEnum.FILTER_PREFIX.length; i++)
      if (input.indexOf(SearchFilterEnum.FILTER_PREFIX[i]) === 0) return i;
    return SearchFilterEnum.DEFAULT;
  }
};
