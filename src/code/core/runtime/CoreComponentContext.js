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
  constructor(displayObjectContainer, t, setupFlags, a) {
    super(null, Component.COMPONENT_FLAG_CONTEXT, new AssetLibraryCollection("_core_assets"));
    this._displayObjectContainer = displayObjectContainer;
    this._errorReporter = t ?? new DefaultCoreErrorReporter();
    this._arguments = a ?? new Map();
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
  error(e, t, r = -1, error = null) {
    super.error(e, t, r, error);
    this._errorReporter.logError(e, t, r, error);
    return t && this.isCrashOnCriticalError() && !this.isExcludedFromCrash(r) && !this.disposed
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
  hibernate(hibernationLevel, t = 1) {
    if (!this.hibernating) {
      PurgeTrigger.stop();
      this._hibernationLevel = hibernationLevel;
      this._hibernationUpdateFrequency = 1e3 / Math.max(1, t);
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
      for (let e of this._components) if (e.locked) return true;
    }
    return false;
  }
  getLockedComponents() {
    return this._components.filter((e) => e.locked);
  }
  readConfigDocument(e, loadingEventDelegate = null) {
    this.debug("Parsing config document");
    this._loadingEventDelegate = loadingEventDelegate;
    if (this._libraryLoaderQueue == null) {
      this._libraryLoaderQueue = new LibraryLoaderQueue(this._debug);
    }
    this._numberOfFilesInConfig = 0;
    let r = typeof e == "string" ? xmlFactory(e) : e;
    let a = {};
    let s = [
      ...this.collectLibraryEntries(r.child("asset-libraries").child("library"), "asset"),
      ...this.collectLibraryEntries(r.child("service-libraries").child("library"), "service"),
      ...this.collectLibraryEntries(r.child("component-libraries").child("library"), "component"),
    ];
    for (let o of s) {
      let libraryLoader = new LibraryLoader(a, true, this._debug);
      libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.updateLoadingProcess);
      libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.errorInLoadingProcess);
      libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.updateLoadingProgress);
      if (o.kind === "asset") {
        this._assetLibraryLoaders.add(libraryLoader);
        this.assets.loadFromFile(libraryLoader, true);
      }
      libraryLoader.load(new URLRequest(this.updateUrlProtocol(o.url)));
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
  setProfilerMode(e) {
    if (e) {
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
        let r = this._updateReceivers[i];
        for (let j = r.length - 1; j >= 0; j--) {
          let s = r[j];
          if (s instanceof UpdateDelegate) {
            r[j] = s.receiver;
            s.dispose();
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
        let r = this._updateReceivers[i];
        for (let j = r.length - 1; j >= 0; j--) {
          let s = r[j];
          if (s != null && !(s instanceof UpdateDelegate)) {
            r[j] = new UpdateDelegate(s, this, i);
          }
        }
      }
  }
  propertyExists(e) {
    return this._properties.has(e);
  }
  getProperty(e, t = null) {
    let r = this._properties.get(e) ?? "";
    if (t != null) for (let [a, s] of t.entries()) r = r.replaceAll(`%${a}%`, s);
    return r;
  }
  setProperty(e, t, r = false, a = false) {
    if (!this._lockedPropertyKeys.has(e)) {
      this._properties.set(e, t);
      if (r) {
        this._lockedPropertyKeys.add(e);
      }
    }
  }
  getBoolean(e) {
    let t = this.getProperty(e).toLowerCase();
    return t === "1" || t === "true";
  }
  getInteger(e, t) {
    let r = Number.parseInt(this.getProperty(e), 10);
    return Number.isNaN(r) ? t : r;
  }
  interpolate(e) {
    return e.replace(/%([^%]+)%/g, (t, r) => this.getProperty(String(r)));
  }
  updateUrlProtocol(e) {
    return e;
  }
  registerUpdateReceiver(e, t) {
    this.removeUpdateReceiver(e);
    let r = Math.max(0, Math.min(CoreComponentContext.NUM_UPDATE_RECEIVER_LEVELS - 1, t));
    if (
      (this._profiler != null
        ? Core.CORE_SETUP_FRAME_UPDATE_PROFILER
        : this._setupFlags & Core.CORE_SETUP_FRAME_UPDATE_MASK) === Core.CORE_SETUP_FRAME_UPDATE_EXPERIMENT
    ) {
      this._updateReceivers[r].push(new UpdateDelegate(e, this, r));
    } else {
      this._updateReceivers[r].push(e);
    }
  }
  removeUpdateReceiver(e) {
    if (this.disposed) return;
    let t =
      this._profiler != null
        ? Core.CORE_SETUP_FRAME_UPDATE_PROFILER
        : this._setupFlags & Core.CORE_SETUP_FRAME_UPDATE_MASK;
    for (let i = 0; i < CoreComponentContext.NUM_UPDATE_RECEIVER_LEVELS; i++) {
      let a = this._updateReceivers[i];
      if (t === Core.CORE_SETUP_FRAME_UPDATE_EXPERIMENT)
        for (let j = 0; j < a.length; j++) {
          let o = a[j];
          if (o instanceof UpdateDelegate && o.receiver === e) {
            o.dispose();
            a.splice(j, 1);
            return;
          }
        }
      else {
        let index = a.indexOf(e);
        if (index >= 0) {
          a[index] = null;
          return;
        }
      }
    }
  }
  writeDictionaryToProxy(e, t) {
    return CoreComponentContext.writeObjectToProxy(e, t);
  }
  readDictionaryFromProxy(e) {
    let t = CoreComponentContext.readObjectFromProxy(e);
    return t instanceof Map ? t : null;
  }
  writeXMLToProxy(e, t) {
    return CoreComponentContext.writeObjectToProxy(e, typeof t == "string" ? xmlFactory(t) : t);
  }
  readXMLFromProxy(e) {
    let t = CoreComponentContext.readObjectFromProxy(e);
    return t ?? null;
  }
  readStringFromProxy(e) {
    try {
      let t = this.fileProxy?.readCache(e);
      return t == null ? null : ((t.position = 0), t.readUTFBytes(t.length));
    } catch {
      return null;
    }
  }
  writeStringToProxy(e, t) {
    try {
      if (this.fileProxy == null) return false;
      let byteArray = new ByteArray();
      byteArray.writeUTFBytes(t ?? "");
      this.fileProxy.writeCache(e, byteArray);
      return true;
    } catch {
      return false;
    }
  }
  static writeObjectToProxy(e, t) {
    try {
      let fileProxy = Core.instance?.fileProxy;
      if (fileProxy == null) return false;
      let byteArray = new ByteArray();
      byteArray.writeObject(this.serializeProxyValue(t));
      fileProxy.writeCache(e, byteArray);
      return true;
    } catch {
      return false;
    }
  }
  static readObjectFromProxy(e) {
    try {
      let fileProxy = Core.instance?.fileProxy;
      if (fileProxy == null) return null;
      let a = fileProxy.readCache(e);
      return a == null ? null : ((a.position = 0), this.deserializeProxyValue(a.readObject()));
    } catch {
      return null;
    }
  }
  static serializeProxyValue(e) {
    if (e == null || typeof e == "boolean" || typeof e == "number" || typeof e == "string") return e ?? null;
    if (e instanceof Map)
      return {
        __habboProxyType: "Map",
        entries: Array.from(e.entries(), ([t, r]) => [this.serializeProxyValue(t), this.serializeProxyValue(r)]),
      };
    if (this.isXmlObject(e)) return { __habboProxyType: "XML", value: String(e) };
    if (Array.isArray(e)) return e.map((t) => this.serializeProxyValue(t));
    if (typeof e == "object") {
      let t = {};
      for (let [r, a] of Object.entries(e)) t[r] = this.serializeProxyValue(a);
      return t;
    }
    return String(e);
  }
  static deserializeProxyValue(e) {
    if (e == null || typeof e == "boolean" || typeof e == "number" || typeof e == "string") return e;
    if (Array.isArray(e)) return e.map((t) => this.deserializeProxyValue(t));
    if (this.isSerializedProxyMap(e))
      return new Map(e.entries.map(([t, r]) => [this.deserializeProxyValue(t), this.deserializeProxyValue(r)]));
    if (this.isSerializedProxyXml(e)) return xmlFactory(e.value);
    if (typeof e == "object") {
      let t = {};
      for (let [r, a] of Object.entries(e)) t[r] = this.deserializeProxyValue(a);
      return t;
    }
    return e;
  }
  static isSerializedProxyMap(e) {
    return (
      typeof e == "object" &&
      e != null &&
      "__habboProxyType" in e &&
      e.__habboProxyType === "Map" &&
      Array.isArray(e.entries)
    );
  }
  static isSerializedProxyXml(e) {
    return (
      typeof e == "object" &&
      e != null &&
      "__habboProxyType" in e &&
      e.__habboProxyType === "XML" &&
      typeof e.value == "string"
    );
  }
  static isXmlObject(e) {
    return (
      typeof e == "object" && e != null && typeof e.toXMLString == "function" && typeof e.appendChild == "function"
    );
  }
  reboot() {
    this._rebootOnNextFrame = true;
  }
  dispose() {
    if (!this.disposed) {
      PurgeTrigger.stop();
      for (let e of this._updateReceivers)
        for (let t of e)
          if (t instanceof UpdateDelegate) {
            t.dispose();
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
  selectFrameUpdateHandler(e) {
    switch (e) {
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
  isExcludedFromCrash(e) {
    let property = this.getProperty("error_handling.exclude_crashing");
    return property ? property.split(",").includes(String(e)) : false;
  }
  collectLibraryEntries(e, kind) {
    let r = [];
    for (let a of e.toArray()) {
      let s = a;
      let o = String(s.attribute("url") || s.attribute("path"));
      if (o.length > 0) {
        r.push({ kind, url: o });
      }
    }
    return r;
  }
  removeLibraryLoaderListeners(e) {
    e.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.updateLoadingProcess);
    e.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.errorInLoadingProcess);
    e.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_PROGRESS, this.updateLoadingProgress);
  }
  finalizeLoadingEventDelegate() {
    if (this._loadingEventDelegate != null) {
      this._loadingEventDelegate.dispatchEvent?.(new FlashEvent(FlashEvent.COMPLETE));
      this._loadingEventDelegate = null;
    }
  }
  dispatchLibraryProgress(e) {
    this._loadingEventDelegate?.dispatchEvent?.(
      new LibraryProgressEvent(
        e.url ?? "",
        this._numberOfFilesInConfig - this.getNumberOfFilesPending(),
        this._numberOfFilesInConfig,
        e.elapsedTime,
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
    let e = Date.now();
    let t = e - this._lastUpdateTimeMs;
    if (!this.hibernating || t > this._hibernationUpdateFrequency) {
      this._frameUpdateHandler(e, t);
      this._lastUpdateTimeMs = e;
    }
  }, "onCoreEnterFrame");
  updateLoadingProcess = __name((e) => {
    let target = e.target;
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
  errorInLoadingProcess = __name((e) => {
    let t = e;
    let target = t.target;
    if (target != null) {
      this.removeLibraryLoaderListeners(target);
      this.error(
        `Failed to download library "${target.url}" HTTP status ${t.status} bytes loaded ${t.bytesLoaded}/${t.bytesTotal} : ${target.getLastErrorMessage()}`,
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
  updateLoadingProgress = __name((e) => {
    let t = e;
    let target = t.target;
    if (target != null) {
      this._loadingEventDelegate?.dispatchEvent?.(
        new LibraryProgressEvent(target.url ?? "", t.bytesLoaded, t.bytesTotal, target.elapsedTime),
      );
    }
  }, "updateLoadingProgress");
  simpleFrameUpdateHandler = __name((e, t) => {
    for (let i = 0; i < this.maxPriority; i++) {
      this._skippedFramesByPriority[i] = 0;
      this.updateReceiversAtLevel(i, t, false, false);
    }
  }, "simpleFrameUpdateHandler");
  complexFrameUpdateHandler = __name((e, t) => {
    let r = 1e3 / (this._displayObjectContainer?.stage?.frameRate ?? 60);
    let a = true;
    for (let s = 0; s < this.maxPriority && a; s++) {
      let o = Date.now() - e;
      let d = false;
      if (o > r && this._skippedFramesByPriority[s] < s) {
        this._skippedFramesByPriority[s] += 1;
        d = true;
      }
      if (!d) {
        this._skippedFramesByPriority[s] = 0;
        a = this.updateReceiversAtLevel(s, t, false, true);
      }
    }
  }, "complexFrameUpdateHandler");
  profilerFrameUpdateHandler = __name((e, t) => {
    this._profiler?.start();
    for (let i = 0; i < this.maxPriority; i++) {
      this._skippedFramesByPriority[i] = 0;
      this.updateReceiversAtLevel(i, t, true, false);
    }
    this._profiler?.stop();
  }, "profilerFrameUpdateHandler");
  experimentalFrameUpdateHandler = __name(() => {
    for (let i = 0; i < CoreComponentContext.NUM_UPDATE_RECEIVER_LEVELS; i++) {
      let t = this._updateReceivers[i];
      for (let j = t.length - 1; j >= 0; j--) {
        let a = t[j];
        if (a == null || (a instanceof UpdateDelegate && a.disposed)) {
          if (a instanceof UpdateDelegate) {
            a.dispose();
          }
          t.splice(j, 1);
        }
      }
    }
  }, "experimentalFrameUpdateHandler");
  debugFrameUpdateHandler = __name((e, t) => {
    for (let i = 0; i < this.maxPriority; i++) {
      this._skippedFramesByPriority[i] = 0;
      this.updateReceiversAtLevel(i, t, false, false, true);
    }
  }, "debugFrameUpdateHandler");
  updateReceiversAtLevel(e, t, r, a, s = false) {
    let o = this._updateReceivers[e];
    let d = 0;
    for (; d < o.length;) {
      let c = o[d];
      if (c == null || c.disposed) {
        if (c instanceof UpdateDelegate) {
          c.dispose();
        }
        o.splice(d, 1);
        continue;
      }
      if (c instanceof UpdateDelegate) {
        d += 1;
        continue;
      }
      try {
        if (r && this._profiler != null) {
          this._profiler.update(c, t);
        } else {
          c.update(t);
        }
      } catch (error) {
        let l = error instanceof Error ? error : new Error(String(error));
        let b = `Error in update receiver "${getQualifiedClassName(c)}": ${s ? l : l.message}`;
        if (s) this.error(b, false, l instanceof Error ? 0 : -1, l);
        else if (this.error(b, true, 0, l) && a) return false;
      }
      d += 1;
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
    let e = Date.now();
    let t = e - this._lastUpdateTimeMs;
    this._lastUpdateTimeMs = e;
    if (this._priority > 0 && this._framesSkipped < this._priority) {
      let frameRate = this._context.displayObjectContainer_?.stage?.frameRate ?? 60;
      if (t > 1e3 / frameRate) {
        this._framesSkipped += 1;
        return;
      }
    }
    this._framesSkipped = 0;
    try {
      this._receiver.update(t);
    } catch (error) {
      let a = error instanceof Error ? error : new Error(String(error));
      this._context.error(
        `Error in update receiver "${getQualifiedClassName(this._receiver)}": ${a.message}`,
        true,
        0,
        a,
      );
    }
  }, "onFrameUpdate");
};
