var FakeContext = class {
  static {
    __name(this, "FakeContext");
  }
  _events;
  _assets;
  _configuration = null;
  _arguments;
  _disposed = false;
  constructor(e) {
    this._events = new EventDispatcher();
    this._assets = new AssetLibraryCollection("fakeAssetCollection");
    this._assets.addAssetLibrary(new AssetLibrary("_assetsTemp@"));
    this._arguments = new Map(e);
  }
  get assets() {
    return this._assets;
  }
  get events() {
    return this._events;
  }
  get root() {
    return null;
  }
  error(e, t, r = -1, a = null) {
    return false;
  }
  getLastErrorMessage() {
    return "";
  }
  debug(e) {}
  getLastDebugMessage() {
    return "";
  }
  warning(e) {}
  getLastWarningMessage() {
    return "";
  }
  get displayObjectContainer_() {
    return null;
  }
  loadFromFile(e, t) {
    return null;
  }
  attachComponent(e, t) {}
  detachComponent(e) {}
  prepareComponent(e, t = 0, r = null) {
    return null;
  }
  prepareAssetLibrary(e, t) {
    return false;
  }
  registerUpdateReceiver(e, t) {}
  removeUpdateReceiver(e) {}
  toXMLString(e = 0) {
    return "";
  }
  queueInterface(e, t = null) {
    return null;
  }
  release(e) {
    return 0;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._assets.dispose();
      this._events = null;
      this._assets = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  injectDependencies(e) {}
  get configuration() {
    return this._configuration;
  }
  set configuration(e) {
    this._configuration = e;
  }
  addLinkEventTracker(e) {}
  removeLinkEventTracker(e) {}
  createLinkEvent(e) {}
  get linkEventTrackers() {
    return [];
  }
  initialize() {}
  purge() {}
  hibernate(e, t = 1) {}
  resume() {}
  readConfigDocument(e, t = null) {}
  writeDictionaryToProxy(e, t) {
    return false;
  }
  readDictionaryFromProxy(e) {
    return new Map();
  }
  writeXMLToProxy(e, t) {
    return false;
  }
  readXMLFromProxy(e) {
    return xmlFactory("");
  }
  readStringFromProxy(e) {
    return "";
  }
  writeStringToProxy(e, t) {
    return false;
  }
  getNumberOfFilesPending() {
    return 0;
  }
  getNumberOfFilesLoaded() {
    return 0;
  }
  setProfilerMode(e) {}
  get arguments() {
    return this._arguments;
  }
  clearArguments() {
    this._arguments = new Map();
  }
  propertyExists(e) {
    return false;
  }
  getProperty(e, t = null) {
    return "";
  }
  setProperty(e, t, r = false, a = false) {}
  getBoolean(e) {
    return false;
  }
  getInteger(e, t) {
    return 0;
  }
  interpolate(e) {
    return "";
  }
  updateUrlProtocol(e) {
    return "";
  }
  get fileProxy() {
    return null;
  }
};
