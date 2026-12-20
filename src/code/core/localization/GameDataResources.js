var GameDataResources = class GameDataResources {
  static {
    __name(this, "GameDataResources");
  }
  _resourceUrls = new Map();
  _resourceHashes = new Map();
  _externalTextsUrl = "";
  _externalTextsHash = "";
  _externalVariablesUrl = "";
  _externalVariablesHash = "";
  _furniDataUrl = "";
  _furniDataHash = "";
  _productDataUrl = "";
  _productDataHash = "";
  _figurePartListUrl = "";
  _figurePartListHash = "";
  static parse(e) {
    let t = JSON.parse(e);
    let gameDataResources = new GameDataResources();
    for (let a of t.hashes ?? [])
      switch ((gameDataResources.setResource(a.name, a.url, a.hash), a.name)) {
        case "external_texts":
          gameDataResources._externalTextsUrl = a.url;
          gameDataResources._externalTextsHash = a.hash;
          break;
        case "external_variables":
          gameDataResources._externalVariablesUrl = a.url;
          gameDataResources._externalVariablesHash = a.hash;
          break;
        case "furnidata":
          gameDataResources._furniDataUrl = a.url;
          gameDataResources._furniDataHash = a.hash;
          break;
        case "productdata":
          gameDataResources._productDataUrl = a.url;
          gameDataResources._productDataHash = a.hash;
          break;
        case "figurepartlist_json":
          gameDataResources._figurePartListUrl = a.url;
          gameDataResources._figurePartListHash = a.hash;
          break;
      }
    return gameDataResources;
  }
  setResource(e, t, r) {
    if (e) {
      this._resourceUrls.set(e, t);
      this._resourceHashes.set(e, r);
    }
  }
  isValid() {
    return !!(
      this._externalTextsUrl &&
      this._externalTextsHash &&
      this._externalVariablesUrl &&
      this._externalVariablesHash &&
      this._furniDataUrl &&
      this._furniDataHash &&
      this._productDataUrl &&
      this._productDataHash
    );
  }
  getExternalTextsUrl() {
    return this._externalTextsUrl;
  }
  getExternalTextsHash() {
    return this._externalTextsHash;
  }
  getExternalVariablesUrl() {
    return this._externalVariablesUrl;
  }
  getExternalVariablesHash() {
    return this._externalVariablesHash;
  }
  getFurniDataUrl() {
    return this._furniDataUrl;
  }
  getFurniDataHash() {
    return this._furniDataHash;
  }
  getProductDataUrl() {
    return this._productDataUrl;
  }
  getProductDataHash() {
    return this._productDataHash;
  }
  getResourceUrl(e) {
    return this._resourceUrls.get(e) ?? null;
  }
  getResourceHash(e) {
    return this._resourceHashes.get(e) ?? null;
  }
  getFigurePartListUrl() {
    return this._figurePartListUrl;
  }
  getFigurePartListHash() {
    return this._figurePartListHash;
  }
};
