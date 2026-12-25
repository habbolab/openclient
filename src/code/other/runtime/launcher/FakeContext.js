var FakeContext = class {
  static {
    __name(this, "FakeContext");
  }
  _events;
  _assets;
  _configuration = null;
  _arguments;
  _disposed = false;
  constructor(contextArguments) {
    this._events = new EventDispatcher();
    this._assets = new AssetLibraryCollection("fakeAssetCollection");
    this._assets.addAssetLibrary(new AssetLibrary("_assetsTemp@"));
    this._arguments = new Map(contextArguments);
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
  error(message, critical, category = -1, error = null) {
    return false;
  }
  getLastErrorMessage() {
    return "";
  }
  debug(message) {}
  getLastDebugMessage() {
    return "";
  }
  warning(message) {}
  getLastWarningMessage() {
    return "";
  }
  get displayObjectContainer_() {
    return null;
  }
  loadFromFile(urlRequest, loaderContext) {
    return null;
  }
  attachComponent(component, identifiers) {}
  detachComponent(component) {}
  prepareComponent(resource, flags = 0, applicationDomain = null) {
    return null;
  }
  prepareAssetLibrary(manifest, resource) {
    return false;
  }
  registerUpdateReceiver(receiver, priority) {}
  removeUpdateReceiver(receiver) {}
  toXMLString(indent = 0) {
    return "";
  }
  queueInterface(identifier, callback = null) {
    return null;
  }
  release(identifier) {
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
  injectDependencies(component) {}
  get configuration() {
    return this._configuration;
  }
  set configuration(configuration) {
    this._configuration = configuration;
  }
  addLinkEventTracker(linkEventTracker) {}
  removeLinkEventTracker(linkEventTracker) {}
  createLinkEvent(link) {}
  get linkEventTrackers() {
    return [];
  }
  initialize() {}
  purge() {}
  hibernate(hibernationLevel, updatesPerSecond = 1) {}
  resume() {}
  readConfigDocument(configDocument, eventDispatcher = null) {}
  writeDictionaryToProxy(key, value) {
    return false;
  }
  readDictionaryFromProxy(key) {
    return new Map();
  }
  writeXMLToProxy(key, value) {
    return false;
  }
  readXMLFromProxy(key) {
    return xmlFactory("");
  }
  readStringFromProxy(key) {
    return "";
  }
  writeStringToProxy(key, value) {
    return false;
  }
  getNumberOfFilesPending() {
    return 0;
  }
  getNumberOfFilesLoaded() {
    return 0;
  }
  setProfilerMode(enabled) {}
  get arguments() {
    return this._arguments;
  }
  clearArguments() {
    this._arguments = new Map();
  }
  propertyExists(key) {
    return false;
  }
  getProperty(key, parameters = null) {
    return "";
  }
  setProperty(key, value, lockKey = false, unused = false) {}
  getBoolean(key) {
    return false;
  }
  getInteger(key, defaultValue) {
    return 0;
  }
  interpolate(input) {
    return "";
  }
  updateUrlProtocol(url) {
    return "";
  }
  get fileProxy() {
    return null;
  }
};
