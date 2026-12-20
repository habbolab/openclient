var ComponentContext = class extends Component {
  static {
    __name(this, "ComponentContext");
  }
  _components = [];
  _queuees = [];
  _loaders = [];
  _debug = false;
  _displayObjectContainer;
  _configuration = null;
  _linkEventTrackers = [];
  constructor(e, t = 0, assetLibraryCollection = null) {
    super(e, t | Component.COMPONENT_FLAG_CONTEXT, assetLibraryCollection);
    this._displayObjectContainer = new FlashSprite();
  }
  get root() {
    return !this.context || this.context === this ? this : this.context.root;
  }
  get displayObjectContainer_() {
    return this._displayObjectContainer;
  }
  get configuration() {
    return this._configuration;
  }
  set configuration(configuration) {
    this._configuration = configuration;
  }
  purge() {
    super.purge();
    for (let e of this._components)
      if (e !== this) {
        e.purge();
      }
  }
  debug(lastDebug) {
    this._lastDebug = lastDebug;
    if (this._debug) {
      this.events.dispatchEvent?.(new FlashEvent(Component.COMPONENT_EVENT_DEBUG));
    }
  }
  getLastDebugMessage() {
    return this._lastDebug;
  }
  warning(lastWarning) {
    this._lastWarning = lastWarning;
    this.events.dispatchEvent?.(new WarningEvent(Component.COMPONENT_EVENT_WARNING, lastWarning));
  }
  getLastWarningMessage() {
    return this._lastWarning;
  }
  error(lastError, t, r = -1, error = null) {
    this._lastError = lastError;
    this.events.dispatchEvent?.(new CoreErrorEvent(Component.COMPONENT_EVENT_ERROR, lastError, t, r, error));
    return false;
  }
  getLastErrorMessage() {
    return this._lastError;
  }
  loadFromFile(urlRequest, loaderContext) {
    let r = this._loaders.find((s) => s.url === urlRequest.url);
    if (r != null) return r;
    let libraryLoader = new LibraryLoader(loaderContext, false, this._debug);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.loadReadyHandler);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadErrorHandler);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_DEBUG, this.loadDebugHandler);
    libraryLoader.load(urlRequest);
    this._loaders.push(libraryLoader);
    return libraryLoader;
  }
  prepareAssetLibrary(e, t) {
    return this.assets.loadFromResource(e, t);
  }
  prepareComponent(e, t = 0, applicationDomain = null) {
    let a = applicationDomain ?? { getDefinition: __name((c) => null, "getDefinition") };
    let manifestXml = this.getManifestXml(e);
    if (manifestXml == null) return null;
    let o = manifestXml.child("component");
    let d = null;
    for (let c of o.toArray()) {
      let f = c;
      let l = String(f.attribute("class"));
      let definition = a.getDefinition(l) ?? getDefinitionByName(l);
      if (definition == null) {
        this.error(`Invalid component class ${l}!`, true, Core.ERROR_CATEGORY_PREPARE_COMPONENT);
        return null;
      }
      let _ = null;
      let u = f.child("assets");
      let p = f.child("aliases");
      if (u.length() > 0) {
        let I = xmlFactory("<manifest><library /></manifest>");
        let C = I.child("library").toArray()[0];
        C.appendChild(u.toString());
        if (p.length() > 0) {
          C.appendChild(p.toString());
        }
        _ = new AssetLibrary(`_assets@${l}`, I);
        _.loadFromResource(I, e);
      }
      let m = _ == null ? new definition(this, t) : new definition(this, t, _);
      if (_ != null && m.assets !== _) {
        _.dispose();
        this.error(
          `Component "${l}" did not save provided asset library!`,
          true,
          Core.ERROR_CATEGORY_PREPARE_COMPONENT,
        );
        return null;
      }
      let v = f.child("interface");
      let w = [];
      for (let I of v.toArray()) {
        let C = String(I.attribute("iid"));
        let definition = a.getDefinition(C) ?? getDefinitionByName(C);
        if (definition == null) throw new InvalidComponentException(`Identifier class defined in manifest not found: ${C}`);
        let R = new definition();
        if (m.interfaceStructList.find(R) == null) {
          m.interfaceStructList.insert(new InterfaceStruct(R, m));
        }
        w.push(R);
      }
      this.attachComponent(m, w);
      d = m;
    }
    return d;
  }
  attachComponent(component, t) {
    if (this._components.includes(component)) {
      this.error(`Component ${String(component)} already attached to context!`, false);
      return;
    }
    this._components.push(component);
    if (component.locked) {
      component.events.addEventListener?.(Component.COMPONENT_EVENT_UNLOCKED, this.componentUnlockEventHandler);
      component.events.addEventListener?.(Component.INTERNAL_EVENT_UNLOCKED, this.componentUnlockEventHandler);
    }
    for (let r of t) {
      if (component.interfaceStructList.find(r) == null) {
        component.interfaceStructList.insert(new InterfaceStruct(r, component));
      }
      this.interfaceStructList.insert(new InterfaceStruct(r, component));
    }
    if (!component.locked)
      for (let r of t)
        if (this.hasQueueForInterface(r)) {
          this.announceInterfaceAvailability(r, component);
        }
  }
  detachComponent(component) {
    let t = this.interfaceStructList.getIndexByImplementor(component);
    for (; t >= 0;) {
      this.interfaceStructList.remove(t);
      t = this.interfaceStructList.getIndexByImplementor(component);
    }
    let index = this._components.indexOf(component);
    if (index >= 0) {
      this._components.splice(index, 1);
      component.events.removeEventListener?.(Component.COMPONENT_EVENT_UNLOCKED, this.componentUnlockEventHandler);
      component.events.removeEventListener?.(Component.INTERNAL_EVENT_UNLOCKED, this.componentUnlockEventHandler);
    }
  }
  queueInterface(e, callback = null) {
    let structByInterface = this.interfaceStructList.getStructByInterface(e);
    if (structByInterface != null) {
      if (structByInterface.unknown === this && structByInterface.iis === getQualifiedClassName(e)) return super.queueInterface(e, callback);
      let a = structByInterface.unknown?.queueInterface(e, callback);
      if (a != null) return a;
    }
    if (callback != null) {
      this.addQueueeForInterface(e, callback);
      if (this.context != null && this.context !== this) {
        this.context.queueInterface(e, this.onParentInterfaceAvailable);
      }
    }
    return null;
  }
  registerUpdateReceiver(e, t) {
    if (this.root !== this) {
      this.root.registerUpdateReceiver(e, t);
    }
  }
  removeUpdateReceiver(e) {
    if (this.root !== this) {
      this.root.removeUpdateReceiver(e);
    }
  }
  dispose() {
    if (!this.disposed) {
      // patch 079-ticket-later
      for (; this._components.length > 0;) {
        let e = this._components.pop();
        if (e?.allRequiredDependenciesInjected === false && !(e instanceof ComponentContext)) Component.prototype.dispose.call(e);
        else e?.dispose();
      }
      // end patch 079-ticket-later
      for (; this._queuees.length > 0;) this._queuees.pop()?.dispose();
      for (; this._loaders.length > 0;) {
        let e = this._loaders.shift();
        this.removeLibraryLoader(e);
      }
      this._linkEventTrackers = [];
      super.dispose();
    }
  }
  toXMLString(e = 0) {
    let t = "	".repeat(e);
    let qualifiedClassName = getQualifiedClassName(this);
    let a = `${t}<context class="${qualifiedClassName}" >
`;
    let s = [];
    let o = this.interfaceStructList.mapStructsByImplementor(this, s);
    for (let i = 0; i < o; i++) {
      let c = s[i];
      a += `${t}	<interface iid="${c.iis}" refs="${c.references}"/>
`;
    }
    for (let d of this._components)
      if (d !== this) {
        a += d.toXMLString(e + 1);
      }
    a += `${t}</context>
`;
    return a;
  }
  addLinkEventTracker(linkEventTracker) {
    if (!this._linkEventTrackers.includes(linkEventTracker)) {
      this._linkEventTrackers.push(linkEventTracker);
    }
  }
  removeLinkEventTracker(linkEventTracker) {
    let index = this._linkEventTrackers.indexOf(linkEventTracker);
    if (index >= 0) {
      this._linkEventTrackers.splice(index, 1);
    }
  }
  createLinkEvent(e) {
    for (let t of this._linkEventTrackers)
      if (t.linkPattern.length === 0 || e.startsWith(t.linkPattern)) {
        t.linkReceived(e);
      }
  }
  get linkEventTrackers() {
    return this._linkEventTrackers;
  }
  addQueueeForInterface(e, callback) {
    let r = this.getQueueForInterface(e);
    if (r == null) {
      r = new ComponentInterfaceQueue(e);
      this._queuees.push(r);
    }
    r.receivers.unshift(callback);
  }
  hasQueueForInterface(e) {
    return this.getQueueForInterface(e) != null;
  }
  getQueueForInterface(e) {
    let qualifiedClassName = getQualifiedClassName(e);
    return this._queuees.find((r) => getQualifiedClassName(r.identifier) === qualifiedClassName) ?? null;
  }
  announceInterfaceAvailability(e, component) {
    let queueForInterface = this.getQueueForInterface(e);
    if (queueForInterface != null)
      for (; queueForInterface.receivers.length > 0;) {
        let a = queueForInterface.receivers.pop();
        let s = component.queueInterface(e);
        if (s == null) {
          this.error(`Interface ${String(e)} still unavailable!`, true, Core.ERROR_CATEGORY_INTERFACE_AVAILABILITY);
        }
        a?.(e, s);
      }
  }
  removeLibraryLoader(libraryLoader) {
    libraryLoader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.loadReadyHandler);
    libraryLoader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadErrorHandler);
    libraryLoader.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_DEBUG, this.loadDebugHandler);
    libraryLoader.dispose();
    let index = this._loaders.indexOf(libraryLoader);
    if (index >= 0) {
      this._loaders.splice(index, 1);
    }
  }
  getManifestXml(e) {
    try {
      let manifest = e.manifest;
      if (manifest != null && typeof manifest == "object" && "toXMLString" in manifest) return manifest;
      if (typeof manifest == "function") {
        let r = new manifest();
        return xmlFactory(r.readUTFBytes(r.length));
      }
    } catch {
      return null;
    }
    return null;
  }
  loadReadyHandler = __name((e) => {
    let target = e.target;
    if (target != null) {
      this.removeLibraryLoader(target);
      this.prepareComponent(target.resource, Component.COMPONENT_FLAG_NULL, target.domain);
    }
  }, "loadReadyHandler");
  loadErrorHandler = __name((e) => {
    let target = e.target;
    let lastErrorMessage = target?.getLastErrorMessage() ?? "";
    if (target != null) {
      this.removeLibraryLoader(target);
      this.error(
        `Failed to download component resource "${target.url}"!\r${lastErrorMessage}`,
        true,
        Core.ERROR_CATEGORY_COMPONENT_RESOURCE_LOAD_ERROR,
      );
    }
  }, "loadErrorHandler");
  loadDebugHandler = __name((e) => {
    let target = e.target;
    if (target != null) {
      this.debug(target.getLastDebugMessage());
    }
  }, "loadDebugHandler");
  onParentInterfaceAvailable = __name((e, t) => {
    if (t instanceof Component) {
      this.announceInterfaceAvailability(e, t);
    }
  }, "onParentInterfaceAvailable");
  componentUnlockEventHandler = __name((e) => {
    let unknown = e.unknown;
    if (unknown != null && !unknown.disposed) {
      unknown.events.removeEventListener?.(Component.COMPONENT_EVENT_UNLOCKED, this.componentUnlockEventHandler);
      unknown.events.removeEventListener?.(Component.INTERNAL_EVENT_UNLOCKED, this.componentUnlockEventHandler);
    }
    if (!this.disposed && unknown != null) {
      let r = [];
      for (this.interfaceStructList.mapStructsByImplementor(unknown, r); r.length > 0 && !unknown.disposed && !this.disposed;) {
        let a = r.pop();
        this.announceInterfaceAvailability(a.iid, unknown);
      }
      this.root.events.dispatchEvent?.(new FlashEvent(Component.COMPONENT_EVENT_UNLOCKED));
    }
  }, "componentUnlockEventHandler");
};
