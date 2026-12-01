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
  static filterInInput(e) {
    for (let t = 1; t < SearchFilterEnum.FILTER_PREFIX.length; t++)
      if (e.indexOf(SearchFilterEnum.FILTER_PREFIX[t]) === 0) return t;
    return SearchFilterEnum.DEFAULT;
  }
};
