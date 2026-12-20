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
  constructor(e, flags = 0, assetLibraryCollection = null) {
    this._flags = flags;
    this._iids = new InterfaceStructList();
    this._events = new EventDispatcherWrapper();
    this._assets = assetLibraryCollection ?? new AssetLibrary("_internal_asset_library");
    this._context =
      e ??
      ((flags & Component.COMPONENT_FLAG_CONTEXT) !== 0
        ? this
        : (() => {
            throw new Error(`IContext not provided to Component "${ClassUtils.getSimpleQualifiedClassName(this)}"!`);
          })());
    if (this.dependencies.length > 0) {
      this.lock();
    }
    this._requiredDependencyIids = [];
    for (let [a, s] of this.dependencies.entries()) {
      if (s.isRequired) {
        this._requiredDependencyIids.push(ClassUtils.getSimpleQualifiedClassName(s.identifier));
      }
      this.injectDependency(s.identifier, s.dependencySetter, s.isRequired, s.eventListeners);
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
  queueInterface(e, callback = null) {
    let structByInterface = this._iids.getStructByInterface(e);
    if (structByInterface == null) return this._context.queueInterface(e, callback);
    if (this._disposed)
      throw new Error(
        `Failed to queue interface through disposed Component "${ClassUtils.getSimpleQualifiedClassName(this)}"!`,
      );
    if (this._locked) return null;
    structByInterface.reserve();
    let unknown = structByInterface.unknown;
    callback?.(e, unknown);
    return unknown;
  }
  release(e) {
    if (this._disposed) return 0;
    let structByInterface = this._iids.getStructByInterface(e);
    if (structByInterface == null)
      throw ((this._lastError = `Attempting to release unknown interface:${String(e)}!`), new Error(this._lastError));
    let r = structByInterface.release();
    if (
      (this._flags & Component.COMPONENT_FLAG_DISPOSABLE) !== 0 &&
      r === 0 &&
      this._iids.getTotalReferenceCount() === 0
    ) {
      this._context.detachComponent(this);
      this.dispose();
    }
    return r;
  }
  dispose() {
    if (!this._disposed) {
      for (let e of this._dependencyDisposalActions) e();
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
  toXMLString(e = 0) {
    let t = "	".repeat(e);
    let r = `${t}<component class="${getQualifiedClassName(this)}">
`;
    for (let i = 0; i < this._iids.length; i++) {
      let structByIndex = this._iids.getStructByIndex(i);
      if (structByIndex != null) {
        r += `${t}	<interface iid="${structByIndex.iis}" refs="${structByIndex.references}"/>
`;
      }
    }
    r += `${t}</component>
`;
    return r;
  }
  registerUpdateReceiver(e, t) {
    if (!this._disposed) {
      this._context.registerUpdateReceiver(e, t);
    }
  }
  removeUpdateReceiver(e) {
    if (!this._disposed) {
      this._context.removeUpdateReceiver(e);
    }
  }
  propertyExists(e) {
    return this._context.configuration?.propertyExists(e) ?? false;
  }
  getProperty(e, t = null) {
    return this._context.configuration?.getProperty(e, t) ?? "";
  }
  setProperty(e, t, r = false, a = false) {
    this._context.configuration?.setProperty(e, t, r, a);
  }
  getBoolean(e) {
    return this._context.configuration?.getBoolean(e) ?? false;
  }
  getInteger(e, t) {
    return this._context.configuration?.getInteger(e, t) ?? t;
  }
  interpolate(e) {
    return this._context.configuration?.interpolate(e) ?? "";
  }
  updateUrlProtocol(e) {
    return this._context.configuration?.updateUrlProtocol(e) ?? "";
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
  injectDependency(e, callback, r, a) {
    if (r) {
      this._requiredDependencyCount += 1;
    }
    let s = __name((o, d) => {
      if (!(this.disposed || d == null)) {
        callback?.(d);
        if (a != null) {
          let events = d.events;
          for (let f of a) events.addEventListener?.(f.type, f.callback);
        }
        this._dependencyDisposalActions.push(() => {
          if (a != null) {
            let events = d.events;
            for (let f of a) events.removeEventListener?.(f.type, f.callback);
          }
          callback?.(null);
          d.release(e);
        });
        if (r) {
          this.allDependenciesRequested(ClassUtils.getSimpleQualifiedClassName(e));
        }
      }
    }, "onDependencyReady");
    this.queueInterface(e, s);
  }
  allDependenciesRequested(e = "") {
    this._requiredDependencyCount -= 1;
    if (e !== "") {
      let index = this._requiredDependencyIids.indexOf(e);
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
