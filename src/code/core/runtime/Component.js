var Component = class Component {
  static {
    __name(this, "Component");
  }
  static COMPONENT_EVENT_RUNNING = "COMPONENT_EVENT_RUNNING";
  static COMPONENT_EVENT_DISPOSING = "COMPONENT_EVENT_DISPOSING";
  static COMPONENT_EVENT_WARNING = "COMPONENT_EVENT_WARNING";
  static COMPONENT_EVENT_ERROR = "COMPONENT_EVENT_ERROR";
  static COMPONENT_EVENT_DEBUG = "COMPONENT_EVENT_DEBUG";
  static COMPONENT_EVENT_UNLOCKED = "COMPONENT_EVENT_UNLOCKED";
  static COMPONENT_EVENT_REBOOT = "COMPONENT_EVENT_REBOOT";
  static INTERNAL_EVENT_UNLOCKED = "_INTERNAL_EVENT_UNLOCKED";
  static COMPONENT_FLAG_NULL = 0;
  static COMPONENT_FLAG_INTERFACE = 1;
  static COMPONENT_FLAG_CONTEXT = 2;
  static COMPONENT_FLAG_DISPOSABLE = 4;
  _references = 0;
  _lastError = "";
  _lastDebug = "";
  _lastWarning = "";
  _assets;
  _events;
  _iids;
  _disposed = false;
  _locked = false;
  _requiredDependencyCount = 1;
  _requiredDependencyIids;
  _dependencyDisposalActions = [];
  _context;
  _flags;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    this._flags = flags;
    this._iids = new InterfaceStructList();
    this._events = new EventDispatcherWrapper();
    this._assets = assetLibraryCollection ?? new AssetLibrary("_internal_asset_library");
    this._context =
      context ??
      ((flags & Component.COMPONENT_FLAG_CONTEXT) !== 0
        ? this
        : (() => {
            throw new Error(`IContext not provided to Component "${ClassUtils.getSimpleQualifiedClassName(this)}"!`);
          })());
    if (this.dependencies.length > 0) {
      this.lock();
    }
    this._requiredDependencyIids = [];
    for (let [index, dependency] of this.dependencies.entries()) {
      if (dependency.isRequired) {
        this._requiredDependencyIids.push(ClassUtils.getSimpleQualifiedClassName(dependency.identifier));
      }
      this.injectDependency(
        dependency.identifier,
        dependency.dependencySetter,
        dependency.isRequired,
        dependency.eventListeners,
      );
    }
    this.allDependenciesRequested();
  }
  get locked() {
    return this._locked;
  }
  get disposed() {
    return this._disposed;
  }
  get context() {
    return this._context;
  }
  get events() {
    return this._events;
  }
  get assets() {
    return this._assets;
  }
  get flags() {
    return this._flags;
  }
  get dependencies() {
    return [];
  }
  get interfaceStructList() {
    return this._iids;
  }
  get allRequiredDependenciesInjected() {
    return this._requiredDependencyCount === 0;
  }
  get requiredDependencyIdentifiers() {
    return [...this._requiredDependencyIids];
  }
  initComponent() {}
  queueInterface(identifier, callback = null) {
    let structByInterface = this._iids.getStructByInterface(identifier);
    if (structByInterface == null) return this._context.queueInterface(identifier, callback);
    if (this._disposed)
      throw new Error(
        `Failed to queue interface through disposed Component "${ClassUtils.getSimpleQualifiedClassName(this)}"!`,
      );
    if (this._locked) return null;
    structByInterface.reserve();
    let unknown = structByInterface.unknown;
    callback?.(identifier, unknown);
    return unknown;
  }
  release(identifier) {
    if (this._disposed) return 0;
    let structByInterface = this._iids.getStructByInterface(identifier);
    if (structByInterface == null)
      throw (
        (this._lastError = `Attempting to release unknown interface:${String(identifier)}!`),
        new Error(this._lastError)
      );
    let remainingReferences = structByInterface.release();
    if (
      (this._flags & Component.COMPONENT_FLAG_DISPOSABLE) !== 0 &&
      remainingReferences === 0 &&
      this._iids.getTotalReferenceCount() === 0
    ) {
      this._context.detachComponent(this);
      this.dispose();
    }
    return remainingReferences;
  }
  dispose() {
    if (!this._disposed) {
      for (let disposalAction of this._dependencyDisposalActions) disposalAction();
      this._dependencyDisposalActions = [];
      this._events.dispatchEvent(new FlashEvent(Component.COMPONENT_EVENT_DISPOSING));
      this._events.dispose();
      this._iids.dispose();
      this._assets.dispose();
      this._context = null;
      this._references = 0;
      this._disposed = true;
    }
  }
  purge() {}
  toString() {
    return `[component ${ClassUtils.getSimpleQualifiedClassName(this)} refs: ${this._references}]`;
  }
  toXMLString(indent = 0) {
    let tabs = "	".repeat(indent);
    let xml = `${tabs}<component class="${getQualifiedClassName(this)}">
`;
    for (let i = 0; i < this._iids.length; i++) {
      let structByIndex = this._iids.getStructByIndex(i);
      if (structByIndex != null) {
        xml += `${tabs}	<interface iid="${structByIndex.iis}" refs="${structByIndex.references}"/>
`;
      }
    }
    xml += `${tabs}</component>
`;
    return xml;
  }
  registerUpdateReceiver(receiver, priority) {
    if (!this._disposed) {
      this._context.registerUpdateReceiver(receiver, priority);
    }
  }
  removeUpdateReceiver(receiver) {
    if (!this._disposed) {
      this._context.removeUpdateReceiver(receiver);
    }
  }
  propertyExists(key) {
    return this._context.configuration?.propertyExists(key) ?? false;
  }
  getProperty(key, parameters = null) {
    return this._context.configuration?.getProperty(key, parameters) ?? "";
  }
  setProperty(key, value, lockKey = false, unused = false) {
    this._context.configuration?.setProperty(key, value, lockKey, unused);
  }
  getBoolean(key) {
    return this._context.configuration?.getBoolean(key) ?? false;
  }
  getInteger(key, defaultValue) {
    return this._context.configuration?.getInteger(key, defaultValue) ?? defaultValue;
  }
  interpolate(input) {
    return this._context.configuration?.interpolate(input) ?? "";
  }
  updateUrlProtocol(url) {
    return this._context.configuration?.updateUrlProtocol(url) ?? "";
  }
  lock() {
    this._locked = true;
  }
  unlock() {
    if (this._locked) {
      this._locked = false;
      this._events.dispatchEvent(new LockEvent(Component.INTERNAL_EVENT_UNLOCKED, this));
    }
  }
  injectDependency(identifier, callback, isRequired, eventListeners) {
    if (isRequired) {
      this._requiredDependencyCount += 1;
    }
    let onDependencyReady = __name((requestedIdentifier, dependency) => {
      if (!(this.disposed || dependency == null)) {
        callback?.(dependency);
        if (eventListeners != null) {
          let events = dependency.events;
          for (let eventListener of eventListeners)
            events.addEventListener?.(eventListener.type, eventListener.callback);
        }
        this._dependencyDisposalActions.push(() => {
          if (eventListeners != null) {
            let events = dependency.events;
            for (let eventListener of eventListeners)
              events.removeEventListener?.(eventListener.type, eventListener.callback);
          }
          callback?.(null);
          dependency.release(identifier);
        });
        if (isRequired) {
          this.allDependenciesRequested(ClassUtils.getSimpleQualifiedClassName(identifier));
        }
      }
    }, "onDependencyReady");
    this.queueInterface(identifier, onDependencyReady);
  }
  allDependenciesRequested(identifierName = "") {
    this._requiredDependencyCount -= 1;
    if (identifierName !== "") {
      let index = this._requiredDependencyIids.indexOf(identifierName);
      if (index >= 0) {
        this._requiredDependencyIids.splice(index, 1);
      }
    }
    if (this._requiredDependencyCount === 0) {
      this.initComponent();
      this.unlock();
    }
  }
};
