var ContextContainer = class {
  static {
    __name(this, "ContextContainer");
  }
  _navigator;
  _quickLinksBySearchCode = null;
  _savedSearches = [];
  constructor(navigator) {
    this._navigator = navigator;
  }
  hasContextFor(e) {
    return this._quickLinksBySearchCode == null ? false : this._quickLinksBySearchCode.hasKey(e);
  }
  initialize(navigatorMetaDataParser) {
    this._quickLinksBySearchCode = new HabboMap();
    for (let t of navigatorMetaDataParser.topLevelContexts)
      this._quickLinksBySearchCode.add(t.searchCode, t.quickLinks);
  }
  getTopLevelSearches() {
    return this._quickLinksBySearchCode?.getKeys() ?? [];
  }
  get savedSearches() {
    return this._savedSearches;
  }
  set savedSearches(savedSearches) {
    this._savedSearches = savedSearches;
  }
  isReady() {
    return this._quickLinksBySearchCode != null;
  }
};
