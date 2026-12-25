var CoreComponentContext = class CoreComponentContext extends ComponentContext {
  static {
    __name(this, "CoreComponentContext");
  }
  static NUM_UPDATE_RECEIVER_LEVELS = 3;
  static _fileProxy = null;
  _libraryLoaderQueue = null;
  _loadingEventDelegate = null;
  _numberOfFilesInConfig = 0;
  _frameUpdateHandler;
  _profiler = null;
  _profilerViewer = null;
  _errorReporter;
  _updateReceivers = [];
  _skippedFramesByPriority = [];
  _properties = new Map();
  _lockedPropertyKeys = new Set();
  _lastUpdateTimeMs = Date.now();
  _setupFlags = 0;
  _hibernationLevel = -1;
  _hibernationUpdateFrequency = 0;
  _arguments;
  _assetLibraryLoaders = new WeakSet();
  _rebootOnNextFrame = false;
  constructor(displayObjectContainer, errorReporter, setupFlags, startupArguments) {
    super(null, Component.COMPONENT_FLAG_CONTEXT, new AssetLibraryCollection("_core_assets"));
    this._displayObjectContainer = displayObjectContainer;
    this._errorReporter = errorReporter ?? new DefaultCoreErrorReporter();
    this._arguments = startupArguments ?? new Map();
    this._setupFlags = setupFlags;
    this._debug = (setupFlags & Core.CORE_SETUP_DEBUG) === Core.CORE_SETUP_DEBUG;
    this._frameUpdateHandler = this.simpleFrameUpdateHandler;
    for (let i = 0; i < CoreComponentContext.NUM_UPDATE_RECEIVER_LEVELS; i++) {
      this._updateReceivers.push([]);
      this._skippedFramesByPriority.push(0);
    }
    this.attachComponent(this, [new IIDCore()]);
    this._displayObjectContainer?.addEventListener(FlashEvent.ENTER_FRAME, this.onCoreEnterFrame);
    this.selectFrameUpdateHandler(setupFlags & Core.CORE_SETUP_FRAME_UPDATE_MASK);
    Core.registerInstance(this);
  }
  static get fileProxy() {
    return this._fileProxy;
  }
  static set fileProxy(fileProxy) {
    this._fileProxy = fileProxy;
  }
  get fileProxy() {
    return CoreComponentContext._fileProxy;
  }
  get arguments() {
    return this._arguments;
  }
  error(message, critical, category = -1, error = null) {
    super.error(message, critical, category, error);
    this._errorReporter.logError(message, critical, category, error);
    return critical && this.isCrashOnCriticalError() && !this.isExcludedFromCrash(category) && !this.disposed
      ? (this.dispose(), true)
      : false;
  }
  initialize() {
    if (this.hasLockedComponents()) {
      this.events.addEventListener?.(Component.COMPONENT_EVENT_UNLOCKED, this.unlockEventHandler);
    } else {
      this.doInitialize();
    }
  }
  purge() {
    super.purge();
  }
  hibernate(hibernationLevel, updatesPerSecond = 1) {
    if (!this.hibernating) {
      PurgeTrigger.stop();
      this._hibernationLevel = hibernationLevel;
      this._hibernationUpdateFrequency = 1e3 / Math.max(1, updatesPerSecond);
    }
  }
  resume() {
    if (this.hibernating) {
      PurgeTrigger.start();
      this._hibernationLevel = -1;
      this._hibernationUpdateFrequency = 0;
    }
  }
  clearArguments() {
    this._arguments = new Map();
  }
  hasLockedComponents() {
    if (this._components != null) {
      for (let component of this._components) if (component.locked) return true;
    }
    return false;
  }
  getLockedComponents() {
    return this._components.filter((component) => component.locked);
  }
  readConfigDocument(configDocument, loadingEventDelegate = null) {
    this.debug("Parsing config document");
    this._loadingEventDelegate = loadingEventDelegate;
    if (this._libraryLoaderQueue == null) {
      this._libraryLoaderQueue = new LibraryLoaderQueue(this._debug);
    }
    this._numberOfFilesInConfig = 0;
    let configXml = typeof configDocument == "string" ? xmlFactory(configDocument) : configDocument;
    let loaderContext = {};
    let libraryEntries = [
      ...this.collectLibraryEntries(configXml.child("asset-libraries").child("library"), "asset"),
      ...this.collectLibraryEntries(configXml.child("service-libraries").child("library"), "service"),
      ...this.collectLibraryEntries(configXml.child("component-libraries").child("library"), "component"),
    ];
    for (let libraryEntry of libraryEntries) {
      let libraryLoader = new LibraryLoader(loaderContext, true, this._debug);
      libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.updateLoadingProcess);
      libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.errorInLoadingProcess);
      libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.updateLoadingProgress);
      if (libraryEntry.kind === "asset") {
        this._assetLibraryLoaders.add(libraryLoader);
        this.assets.loadFromFile(libraryLoader, true);
      }
      libraryLoader.load(new URLRequest(this.updateUrlProtocol(libraryEntry.url)));
      this._libraryLoaderQueue.push(libraryLoader);
      this._numberOfFilesInConfig += 1;
    }
    if (!this.disposed && this.getNumberOfFilesPending() === 0) {
      this.finalizeLoadingEventDelegate();
    }
  }
  getNumberOfFilesPending() {
    return this._libraryLoaderQueue?.length ?? 0;
  }
  getNumberOfFilesLoaded() {
    return this._numberOfFilesInConfig - this.getNumberOfFilesPending();
  }
  setProfilerMode(enabled) {
    if (enabled) {
      this._frameUpdateHandler = this.profilerFrameUpdateHandler;
      if (this._profiler == null || this._profiler.disposed) {
        this._profiler = new CoreProfiler(this);
      }
      if (!this._components.includes(this._profiler)) {
        this.attachComponent(this._profiler, [new IIDProfiler()]);
      }
      if (this._profilerViewer == null) {
        this._profilerViewer = new ProfilerViewer(this._profiler);
        this._displayObjectContainer?.addChild(this._profilerViewer);
      }
      for (let i = 0; i < CoreComponentContext.NUM_UPDATE_RECEIVER_LEVELS; i++) {
        let receivers = this._updateReceivers[i];
        for (let j = receivers.length - 1; j >= 0; j--) {
          let updateReceiver = receivers[j];
          if (updateReceiver instanceof UpdateDelegate) {
            receivers[j] = updateReceiver.receiver;
            updateReceiver.dispose();
          }
        }
      }
      return;
    }
    if (this._profiler != null && this._components.includes(this._profiler)) {
      this.detachComponent(this._profiler);
    }
    this.selectFrameUpdateHandler(this._setupFlags & Core.CORE_SETUP_FRAME_UPDATE_MASK);
    if ((this._setupFlags & Core.CORE_SETUP_FRAME_UPDATE_MASK) === Core.CORE_SETUP_FRAME_UPDATE_EXPERIMENT)
      for (let i = 0; i < CoreComponentContext.NUM_UPDATE_RECEIVER_LEVELS; i++) {
        let receivers = this._updateReceivers[i];
        for (let j = receivers.length - 1; j >= 0; j--) {
          let updateReceiver = receivers[j];
          if (updateReceiver != null && !(updateReceiver instanceof UpdateDelegate)) {
            receivers[j] = new UpdateDelegate(updateReceiver, this, i);
          }
        }
      }
  }
  propertyExists(key) {
    return this._properties.has(key);
  }
  getProperty(key, parameters = null) {
    let value = this._properties.get(key) ?? "";
    if (parameters != null)
      for (let [name, replacement] of parameters.entries()) value = value.replaceAll(`%${name}%`, replacement);
    return value;
  }
  setProperty(key, value, lockKey = false, unused = false) {
    if (!this._lockedPropertyKeys.has(key)) {
      this._properties.set(key, value);
      if (lockKey) {
        this._lockedPropertyKeys.add(key);
      }
    }
  }
  getBoolean(key) {
    let value = this.getProperty(key).toLowerCase();
    return value === "1" || value === "true";
  }
  getInteger(key, defaultValue) {
    let value = Number.parseInt(this.getProperty(key), 10);
    return Number.isNaN(value) ? defaultValue : value;
  }
  interpolate(input) {
    return input.replace(/%([^%]+)%/g, (match, name) => this.getProperty(String(name)));
  }
  updateUrlProtocol(url) {
    return url;
  }
  registerUpdateReceiver(receiver, priority) {
    this.removeUpdateReceiver(receiver);
    let level = Math.max(0, Math.min(CoreComponentContext.NUM_UPDATE_RECEIVER_LEVELS - 1, priority));
    if (
      (this._profiler != null
        ? Core.CORE_SETUP_FRAME_UPDATE_PROFILER
        : this._setupFlags & Core.CORE_SETUP_FRAME_UPDATE_MASK) === Core.CORE_SETUP_FRAME_UPDATE_EXPERIMENT
    ) {
      this._updateReceivers[level].push(new UpdateDelegate(receiver, this, level));
    } else {
      this._updateReceivers[level].push(receiver);
    }
  }
  removeUpdateReceiver(receiver) {
    if (this.disposed) return;
    let frameUpdateMode =
      this._profiler != null
        ? Core.CORE_SETUP_FRAME_UPDATE_PROFILER
        : this._setupFlags & Core.CORE_SETUP_FRAME_UPDATE_MASK;
    for (let i = 0; i < CoreComponentContext.NUM_UPDATE_RECEIVER_LEVELS; i++) {
      let receivers = this._updateReceivers[i];
      if (frameUpdateMode === Core.CORE_SETUP_FRAME_UPDATE_EXPERIMENT)
        for (let j = 0; j < receivers.length; j++) {
          let candidate = receivers[j];
          if (candidate instanceof UpdateDelegate && candidate.receiver === receiver) {
            candidate.dispose();
            receivers.splice(j, 1);
            return;
          }
        }
      else {
        let index = receivers.indexOf(receiver);
        if (index >= 0) {
          receivers[index] = null;
          return;
        }
      }
    }
  }
  writeDictionaryToProxy(key, value) {
    return CoreComponentContext.writeObjectToProxy(key, value);
  }
  readDictionaryFromProxy(key) {
    let value = CoreComponentContext.readObjectFromProxy(key);
    return value instanceof Map ? value : null;
  }
  writeXMLToProxy(key, value) {
    return CoreComponentContext.writeObjectToProxy(key, typeof value == "string" ? xmlFactory(value) : value);
  }
  readXMLFromProxy(key) {
    let value = CoreComponentContext.readObjectFromProxy(key);
    return value ?? null;
  }
  readStringFromProxy(key) {
    try {
      let byteArray = this.fileProxy?.readCache(key);
      return byteArray == null ? null : ((byteArray.position = 0), byteArray.readUTFBytes(byteArray.length));
    } catch {
      return null;
    }
  }
  writeStringToProxy(key, value) {
    try {
      if (this.fileProxy == null) return false;
      let byteArray = new ByteArray();
      byteArray.writeUTFBytes(value ?? "");
      this.fileProxy.writeCache(key, byteArray);
      return true;
    } catch {
      return false;
    }
  }
  static writeObjectToProxy(key, value) {
    try {
      let fileProxy = Core.instance?.fileProxy;
      if (fileProxy == null) return false;
      let byteArray = new ByteArray();
      byteArray.writeObject(this.serializeProxyValue(value));
      fileProxy.writeCache(key, byteArray);
      return true;
    } catch {
      return false;
    }
  }
  static readObjectFromProxy(key) {
    try {
      let fileProxy = Core.instance?.fileProxy;
      if (fileProxy == null) return null;
      let byteArray = fileProxy.readCache(key);
      return byteArray == null ? null : ((byteArray.position = 0), this.deserializeProxyValue(byteArray.readObject()));
    } catch {
      return null;
    }
  }
  static serializeProxyValue(value) {
    if (value == null || typeof value == "boolean" || typeof value == "number" || typeof value == "string")
      return value ?? null;
    if (value instanceof Map)
      return {
        __habboProxyType: "Map",
        entries: Array.from(value.entries(), ([key, entryValue]) => [
          this.serializeProxyValue(key),
          this.serializeProxyValue(entryValue),
        ]),
      };
    if (this.isXmlObject(value)) return { __habboProxyType: "XML", value: String(value) };
    if (Array.isArray(value)) return value.map((item) => this.serializeProxyValue(item));
    if (typeof value == "object") {
      let result = {};
      for (let [key, entryValue] of Object.entries(value)) result[key] = this.serializeProxyValue(entryValue);
      return result;
    }
    return String(value);
  }
  static deserializeProxyValue(value) {
    if (value == null || typeof value == "boolean" || typeof value == "number" || typeof value == "string")
      return value;
    if (Array.isArray(value)) return value.map((item) => this.deserializeProxyValue(item));
    if (this.isSerializedProxyMap(value))
      return new Map(
        value.entries.map(([key, entryValue]) => [
          this.deserializeProxyValue(key),
          this.deserializeProxyValue(entryValue),
        ]),
      );
    if (this.isSerializedProxyXml(value)) return xmlFactory(value.value);
    if (typeof value == "object") {
      let result = {};
      for (let [key, entryValue] of Object.entries(value)) result[key] = this.deserializeProxyValue(entryValue);
      return result;
    }
    return value;
  }
  static isSerializedProxyMap(value) {
    return (
      typeof value == "object" &&
      value != null &&
      "__habboProxyType" in value &&
      value.__habboProxyType === "Map" &&
      Array.isArray(value.entries)
    );
  }
  static isSerializedProxyXml(value) {
    return (
      typeof value == "object" &&
      value != null &&
      "__habboProxyType" in value &&
      value.__habboProxyType === "XML" &&
      typeof value.value == "string"
    );
  }
  static isXmlObject(value) {
    return (
      typeof value == "object" &&
      value != null &&
      typeof value.toXMLString == "function" &&
      typeof value.appendChild == "function"
    );
  }
  reboot() {
    this._rebootOnNextFrame = true;
  }
  dispose() {
    if (!this.disposed) {
      PurgeTrigger.stop();
      for (let receivers of this._updateReceivers)
        for (let receiver of receivers)
          if (receiver instanceof UpdateDelegate) {
            receiver.dispose();
          }
      this._displayObjectContainer?.removeEventListener(FlashEvent.ENTER_FRAME, this.onCoreEnterFrame);
      this._libraryLoaderQueue?.dispose();
      this._libraryLoaderQueue = null;
      this._profiler?.dispose();
      this._profiler = null;
      super.dispose();
    }
  }
  get hibernating() {
    return this._hibernationLevel > -1;
  }
  get maxPriority() {
    return this.hibernating
      ? Math.min(this._hibernationLevel + 1, CoreComponentContext.NUM_UPDATE_RECEIVER_LEVELS)
      : CoreComponentContext.NUM_UPDATE_RECEIVER_LEVELS;
  }
  selectFrameUpdateHandler(frameUpdateMode) {
    switch (frameUpdateMode) {
      case Core.CORE_SETUP_FRAME_UPDATE_SIMPLE:
        this.debug("Core; using simple frame update handler");
        this._frameUpdateHandler = this.simpleFrameUpdateHandler;
        break;
      case Core.CORE_SETUP_FRAME_UPDATE_COMPLEX:
        this.debug("Core; using complex frame update handler");
        this._frameUpdateHandler = this.complexFrameUpdateHandler;
        break;
      case Core.CORE_SETUP_FRAME_UPDATE_PROFILER:
        this.debug("Core; using profiler frame update handler");
        this._frameUpdateHandler = this.profilerFrameUpdateHandler;
        if (this._profiler == null || this._profiler.disposed) {
          this._profiler = new CoreProfiler(this);
        }
        if (!this._components.includes(this._profiler)) {
          this.attachComponent(this._profiler, [new IIDProfiler()]);
        }
        if (this._profilerViewer == null) {
          this._profilerViewer = new ProfilerViewer(this._profiler);
          this._displayObjectContainer?.addChild(this._profilerViewer);
        }
        break;
      case Core.CORE_SETUP_FRAME_UPDATE_EXPERIMENT:
        this.debug("Core; using experimental frame update handler");
        this._frameUpdateHandler = this.experimentalFrameUpdateHandler;
        break;
      default:
        this.debug("Core; using debug frame update handler");
        this._frameUpdateHandler = this.debugFrameUpdateHandler;
        break;
    }
  }
  doInitialize() {
    this.events.dispatchEvent?.(new FlashEvent(Component.COMPONENT_EVENT_RUNNING));
    PurgeTrigger.start();
  }
  isCrashOnCriticalError() {
    return this.getBoolean("error_handling.crash_on_critical_error");
  }
  isExcludedFromCrash(category) {
    let property = this.getProperty("error_handling.exclude_crashing");
    return property ? property.split(",").includes(String(category)) : false;
  }
  collectLibraryEntries(libraries, kind) {
    let entries = [];
    for (let element of libraries.toArray()) {
      let libraryNode = element;
      let url = String(libraryNode.attribute("url") || libraryNode.attribute("path"));
      if (url.length > 0) {
        entries.push({ kind, url });
      }
    }
    return entries;
  }
  removeLibraryLoaderListeners(libraryLoader) {
    libraryLoader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.updateLoadingProcess);
    libraryLoader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.errorInLoadingProcess);
    libraryLoader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.updateLoadingProgress);
  }
  finalizeLoadingEventDelegate() {
    if (this._loadingEventDelegate != null) {
      this._loadingEventDelegate.dispatchEvent?.(new FlashEvent(FlashEvent.COMPLETE));
      this._loadingEventDelegate = null;
    }
  }
  dispatchLibraryProgress(libraryLoader) {
    this._loadingEventDelegate?.dispatchEvent?.(
      new LibraryProgressEvent(
        libraryLoader.url ?? "",
        this._numberOfFilesInConfig - this.getNumberOfFilesPending(),
        this._numberOfFilesInConfig,
        libraryLoader.elapsedTime,
      ),
    );
  }
  unlockEventHandler = __name(() => {
    if (!this.hasLockedComponents()) {
      this.events.removeEventListener?.(Component.COMPONENT_EVENT_UNLOCKED, this.unlockEventHandler);
      this.doInitialize();
    }
  }, "unlockEventHandler");
  onCoreEnterFrame = __name(() => {
    if (this._rebootOnNextFrame) {
      this._displayObjectContainer?.removeEventListener(FlashEvent.ENTER_FRAME, this.onCoreEnterFrame);
      this._rebootOnNextFrame = false;
      this.events.dispatchEvent?.(new FlashEvent(Component.COMPONENT_EVENT_REBOOT));
      return;
    }
    let now = Date.now();
    let elapsed = now - this._lastUpdateTimeMs;
    if (!this.hibernating || elapsed > this._hibernationUpdateFrequency) {
      this._frameUpdateHandler(now, elapsed);
      this._lastUpdateTimeMs = now;
    }
  }, "onCoreEnterFrame");
  updateLoadingProcess = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.removeLibraryLoaderListeners(target);
      if (!this._assetLibraryLoaders.has(target) && target.resource != null) {
        this.prepareComponent(target.resource, Component.COMPONENT_FLAG_NULL, target.domain);
      }
      if (!this.disposed) {
        this.dispatchLibraryProgress(target);
        if (this.getNumberOfFilesPending() === 0) {
          this.finalizeLoadingEventDelegate();
          this.debug("All libraries loaded, Core is now running");
        }
      }
    }
  }, "updateLoadingProcess");
  errorInLoadingProcess = __name((event) => {
    let errorEvent = event;
    let target = errorEvent.target;
    if (target != null) {
      this.removeLibraryLoaderListeners(target);
      this.error(
        `Failed to download library "${target.url}" HTTP status ${errorEvent.status} bytes loaded ${errorEvent.bytesLoaded}/${errorEvent.bytesTotal} : ${target.getLastErrorMessage()}`,
        true,
        Core.ERROR_CATEGORY_DOWNLOAD_LIBRARY,
      );
      if (!this.disposed) {
        this.dispatchLibraryProgress(target);
        if (this.getNumberOfFilesPending() === 0) {
          this.finalizeLoadingEventDelegate();
        }
      }
    }
  }, "errorInLoadingProcess");
  updateLoadingProgress = __name((event) => {
    let progressEvent = event;
    let target = progressEvent.target;
    if (target != null) {
      this._loadingEventDelegate?.dispatchEvent?.(
        new LibraryProgressEvent(
          target.url ?? "",
          progressEvent.bytesLoaded,
          progressEvent.bytesTotal,
          target.elapsedTime,
        ),
      );
    }
  }, "updateLoadingProgress");
  simpleFrameUpdateHandler = __name((now, elapsed) => {
    for (let i = 0; i < this.maxPriority; i++) {
      this._skippedFramesByPriority[i] = 0;
      this.updateReceiversAtLevel(i, elapsed, false, false);
    }
  }, "simpleFrameUpdateHandler");
  complexFrameUpdateHandler = __name((now, elapsed) => {
    let frameDuration = 1e3 / (this._displayObjectContainer?.stage?.frameRate ?? 60);
    let continueUpdating = true;
    for (let level = 0; level < this.maxPriority && continueUpdating; level++) {
      let elapsedInFrame = Date.now() - now;
      let skipped = false;
      if (elapsedInFrame > frameDuration && this._skippedFramesByPriority[level] < level) {
        this._skippedFramesByPriority[level] += 1;
        skipped = true;
      }
      if (!skipped) {
        this._skippedFramesByPriority[level] = 0;
        continueUpdating = this.updateReceiversAtLevel(level, elapsed, false, true);
      }
    }
  }, "complexFrameUpdateHandler");
  profilerFrameUpdateHandler = __name((now, elapsed) => {
    this._profiler?.start();
    for (let i = 0; i < this.maxPriority; i++) {
      this._skippedFramesByPriority[i] = 0;
      this.updateReceiversAtLevel(i, elapsed, true, false);
    }
    this._profiler?.stop();
  }, "profilerFrameUpdateHandler");
  experimentalFrameUpdateHandler = __name(() => {
    for (let i = 0; i < CoreComponentContext.NUM_UPDATE_RECEIVER_LEVELS; i++) {
      let receivers = this._updateReceivers[i];
      for (let j = receivers.length - 1; j >= 0; j--) {
        let receiver = receivers[j];
        if (receiver == null || (receiver instanceof UpdateDelegate && receiver.disposed)) {
          if (receiver instanceof UpdateDelegate) {
            receiver.dispose();
          }
          receivers.splice(j, 1);
        }
      }
    }
  }, "experimentalFrameUpdateHandler");
  debugFrameUpdateHandler = __name((now, elapsed) => {
    for (let i = 0; i < this.maxPriority; i++) {
      this._skippedFramesByPriority[i] = 0;
      this.updateReceiversAtLevel(i, elapsed, false, false, true);
    }
  }, "debugFrameUpdateHandler");
  updateReceiversAtLevel(level, elapsed, profile, stopOnError, debugMode = false) {
    let receivers = this._updateReceivers[level];
    let index = 0;
    for (; index < receivers.length;) {
      let receiver = receivers[index];
      if (receiver == null || receiver.disposed) {
        if (receiver instanceof UpdateDelegate) {
          receiver.dispose();
        }
        receivers.splice(index, 1);
        continue;
      }
      if (receiver instanceof UpdateDelegate) {
        index += 1;
        continue;
      }
      try {
        if (profile && this._profiler != null) {
          this._profiler.update(receiver, elapsed);
        } else {
          receiver.update(elapsed);
        }
      } catch (error) {
        let updateError = error instanceof Error ? error : new Error(String(error));
        let message = `Error in update receiver "${getQualifiedClassName(receiver)}": ${debugMode ? updateError : updateError.message}`;
        if (debugMode) this.error(message, false, updateError instanceof Error ? 0 : -1, updateError);
        else if (this.error(message, true, 0, updateError) && stopOnError) return false;
      }
      index += 1;
    }
    return true;
  }
};
var UpdateDelegate = class {
  static {
    __name(this, "UpdateDelegate");
  }
  _receiver;
  _context;
  _priority;
  _lastUpdateTimeMs = Date.now();
  _framesSkipped = 0;
  _eventDispatcher;
  _eventType;
  constructor(receiver, context, priority) {
    this._receiver = receiver;
    this._context = context;
    this._priority = priority;
    this._eventType = priority === 0 ? FlashEvent.EXIT_FRAME : FlashEvent.ENTER_FRAME;
    this._eventDispatcher = context.displayObjectContainer_?.stage ?? context.displayObjectContainer_;
    this._eventDispatcher?.addEventListener?.(this._eventType, this.onFrameUpdate);
  }
  get receiver() {
    return this._receiver;
  }
  get disposed() {
    return this._receiver == null || this._receiver.disposed;
  }
  dispose() {
    this._eventDispatcher?.removeEventListener?.(this._eventType, this.onFrameUpdate);
    this._receiver = null;
    this._context = null;
  }
  onFrameUpdate = __name(() => {
    if (this.disposed || this._receiver == null || this._context == null) return;
    let now = Date.now();
    let elapsed = now - this._lastUpdateTimeMs;
    this._lastUpdateTimeMs = now;
    if (this._priority > 0 && this._framesSkipped < this._priority) {
      let frameRate = this._context.displayObjectContainer_?.stage?.frameRate ?? 60;
      if (elapsed > 1e3 / frameRate) {
        this._framesSkipped += 1;
        return;
      }
    }
    this._framesSkipped = 0;
    try {
      this._receiver.update(elapsed);
    } catch (error) {
      let updateError = error instanceof Error ? error : new Error(String(error));
      this._context.error(
        `Error in update receiver "${getQualifiedClassName(this._receiver)}": ${updateError.message}`,
        true,
        0,
        updateError,
      );
    }
  }, "onFrameUpdate");
};
