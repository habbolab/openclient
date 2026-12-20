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
  static parse(json) {
    let parsed = JSON.parse(json);
    let gameDataResources = new GameDataResources();
    for (let entry of parsed.hashes ?? [])
      switch ((gameDataResources.setResource(entry.name, entry.url, entry.hash), entry.name)) {
        case "external_texts":
          gameDataResources._externalTextsUrl = entry.url;
          gameDataResources._externalTextsHash = entry.hash;
          break;
        case "external_variables":
          gameDataResources._externalVariablesUrl = entry.url;
          gameDataResources._externalVariablesHash = entry.hash;
          break;
        case "furnidata":
          gameDataResources._furniDataUrl = entry.url;
          gameDataResources._furniDataHash = entry.hash;
          break;
        case "productdata":
          gameDataResources._productDataUrl = entry.url;
          gameDataResources._productDataHash = entry.hash;
          break;
        case "figurepartlist_json":
          gameDataResources._figurePartListUrl = entry.url;
          gameDataResources._figurePartListHash = entry.hash;
          break;
      }
    return gameDataResources;
  }
  setResource(name, url, hash) {
    if (name) {
      this._resourceUrls.set(name, url);
      this._resourceHashes.set(name, hash);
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
  getResourceUrl(name) {
    return this._resourceUrls.get(name) ?? null;
  }
  getResourceHash(name) {
    return this._resourceHashes.get(name) ?? null;
  }
  getFigurePartListUrl() {
    return this._figurePartListUrl;
  }
  getFigurePartListHash() {
    return this._figurePartListHash;
  }
};
