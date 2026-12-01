var ContextContainer = class {
  static {
    __name(this, "ContextContainer");
  }
  _navigator;
  _quickLinksBySearchCode = null;
  _savedSearches = [];
  constructor(e) {
    this._navigator = e;
  }
  hasContextFor(e) {
    return this._quickLinksBySearchCode == null ? false : this._quickLinksBySearchCode.hasKey(e);
  }
  initialize(e) {
    this._quickLinksBySearchCode = new HabboMap();
    for (let t of e.topLevelContexts) this._quickLinksBySearchCode.add(t.searchCode, t.quickLinks);
  }
  getTopLevelSearches() {
    return this._quickLinksBySearchCode?.getKeys() ?? [];
  }
  get savedSearches() {
    return this._savedSearches;
  }
  set savedSearches(e) {
    this._savedSearches = e;
  }
  isReady() {
    return this._quickLinksBySearchCode != null;
  }
};
