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
  constructor(e, t = 0, r = null) {
    super(e, t | Component.COMPONENT_FLAG_CONTEXT, r);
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
  set configuration(e) {
    this._configuration = e;
  }
  purge() {
    super.purge();
    for (let e of this._components)
      if (e !== this) {
        e.purge();
      }
  }
  debug(e) {
    this._lastDebug = e;
    if (this._debug) {
      this.events.dispatchEvent?.(new FlashEvent(Component.COMPONENT_EVENT_DEBUG));
    }
  }
  getLastDebugMessage() {
    return this._lastDebug;
  }
  warning(e) {
    this._lastWarning = e;
    this.events.dispatchEvent?.(new WarningEvent(Component.COMPONENT_EVENT_WARNING, e));
  }
  getLastWarningMessage() {
    return this._lastWarning;
  }
  error(e, t, r = -1, a = null) {
    this._lastError = e;
    this.events.dispatchEvent?.(new CoreErrorEvent(Component.COMPONENT_EVENT_ERROR, e, t, r, a));
    return false;
  }
  getLastErrorMessage() {
    return this._lastError;
  }
  loadFromFile(e, t) {
    let r = this._loaders.find((s) => s.url === e.url);
    if (r != null) return r;
    let a = new LibraryLoader(t, false, this._debug);
    a.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.loadReadyHandler);
    a.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadErrorHandler);
    a.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_DEBUG, this.loadDebugHandler);
    a.load(e);
    this._loaders.push(a);
    return a;
  }
  prepareAssetLibrary(e, t) {
    return this.assets.loadFromResource(e, t);
  }
  prepareComponent(e, t = 0, r = null) {
    let a = r ?? { getDefinition: __name((c) => null, "getDefinition") };
    let s = this.getManifestXml(e);
    if (s == null) return null;
    let o = s.child("component");
    let d = null;
    for (let c of o.toArray()) {
      let f = c;
      let l = String(f.attribute("class"));
      let b = a.getDefinition(l) ?? getDefinitionByName(l);
      if (b == null) {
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
      let m = _ == null ? new b(this, t) : new b(this, t, _);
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
        let E = a.getDefinition(C) ?? getDefinitionByName(C);
        if (E == null) throw new InvalidComponentException(`Identifier class defined in manifest not found: ${C}`);
        let R = new E();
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
  attachComponent(e, t) {
    if (this._components.includes(e)) {
      this.error(`Component ${String(e)} already attached to context!`, false);
      return;
    }
    this._components.push(e);
    if (e.locked) {
      e.events.addEventListener?.(Component.COMPONENT_EVENT_UNLOCKED, this.componentUnlockEventHandler);
      e.events.addEventListener?.(Component.INTERNAL_EVENT_UNLOCKED, this.componentUnlockEventHandler);
    }
    for (let r of t) {
      if (e.interfaceStructList.find(r) == null) {
        e.interfaceStructList.insert(new InterfaceStruct(r, e));
      }
      this.interfaceStructList.insert(new InterfaceStruct(r, e));
    }
    if (!e.locked)
      for (let r of t)
        if (this.hasQueueForInterface(r)) {
          this.announceInterfaceAvailability(r, e);
        }
  }
  detachComponent(e) {
    let t = this.interfaceStructList.getIndexByImplementor(e);
    for (; t >= 0;) {
      this.interfaceStructList.remove(t);
      t = this.interfaceStructList.getIndexByImplementor(e);
    }
    let r = this._components.indexOf(e);
    if (r >= 0) {
      this._components.splice(r, 1);
      e.events.removeEventListener?.(Component.COMPONENT_EVENT_UNLOCKED, this.componentUnlockEventHandler);
      e.events.removeEventListener?.(Component.INTERNAL_EVENT_UNLOCKED, this.componentUnlockEventHandler);
    }
  }
  queueInterface(e, t = null) {
    let r = this.interfaceStructList.getStructByInterface(e);
    if (r != null) {
      if (r.unknown === this && r.iis === getQualifiedClassName(e)) return super.queueInterface(e, t);
      let a = r.unknown?.queueInterface(e, t);
      if (a != null) return a;
    }
    if (t != null) {
      this.addQueueeForInterface(e, t);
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
    let r = getQualifiedClassName(this);
    let a = `${t}<context class="${r}" >
`;
    let s = [];
    let o = this.interfaceStructList.mapStructsByImplementor(this, s);
    for (let d = 0; d < o; d++) {
      let c = s[d];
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
  addLinkEventTracker(e) {
    if (!this._linkEventTrackers.includes(e)) {
      this._linkEventTrackers.push(e);
    }
  }
  removeLinkEventTracker(e) {
    let t = this._linkEventTrackers.indexOf(e);
    if (t >= 0) {
      this._linkEventTrackers.splice(t, 1);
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
  addQueueeForInterface(e, t) {
    let r = this.getQueueForInterface(e);
    if (r == null) {
      r = new ComponentInterfaceQueue(e);
      this._queuees.push(r);
    }
    r.receivers.unshift(t);
  }
  hasQueueForInterface(e) {
    return this.getQueueForInterface(e) != null;
  }
  getQueueForInterface(e) {
    let t = getQualifiedClassName(e);
    return this._queuees.find((r) => getQualifiedClassName(r.identifier) === t) ?? null;
  }
  announceInterfaceAvailability(e, t) {
    let r = this.getQueueForInterface(e);
    if (r != null)
      for (; r.receivers.length > 0;) {
        let a = r.receivers.pop();
        let s = t.queueInterface(e);
        if (s == null) {
          this.error(`Interface ${String(e)} still unavailable!`, true, Core.ERROR_CATEGORY_INTERFACE_AVAILABILITY);
        }
        a?.(e, s);
      }
  }
  removeLibraryLoader(e) {
    e.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.loadReadyHandler);
    e.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadErrorHandler);
    e.removeEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_DEBUG, this.loadDebugHandler);
    e.dispose();
    let t = this._loaders.indexOf(e);
    if (t >= 0) {
      this._loaders.splice(t, 1);
    }
  }
  getManifestXml(e) {
    try {
      let t = e.manifest;
      if (t != null && typeof t == "object" && "toXMLString" in t) return t;
      if (typeof t == "function") {
        let r = new t();
        return xmlFactory(r.readUTFBytes(r.length));
      }
    } catch {
      return null;
    }
    return null;
  }
  loadReadyHandler = __name((e) => {
    let t = e.target;
    if (t != null) {
      this.removeLibraryLoader(t);
      this.prepareComponent(t.resource, Component.COMPONENT_FLAG_NULL, t.domain);
    }
  }, "loadReadyHandler");
  loadErrorHandler = __name((e) => {
    let t = e.target;
    let r = t?.getLastErrorMessage() ?? "";
    if (t != null) {
      this.removeLibraryLoader(t);
      this.error(
        `Failed to download component resource "${t.url}"!\r${r}`,
        true,
        Core.ERROR_CATEGORY_COMPONENT_RESOURCE_LOAD_ERROR,
      );
    }
  }, "loadErrorHandler");
  loadDebugHandler = __name((e) => {
    let t = e.target;
    if (t != null) {
      this.debug(t.getLastDebugMessage());
    }
  }, "loadDebugHandler");
  onParentInterfaceAvailable = __name((e, t) => {
    if (t instanceof Component) {
      this.announceInterfaceAvailability(e, t);
    }
  }, "onParentInterfaceAvailable");
  componentUnlockEventHandler = __name((e) => {
    let t = e.unknown;
    if (t != null && !t.disposed) {
      t.events.removeEventListener?.(Component.COMPONENT_EVENT_UNLOCKED, this.componentUnlockEventHandler);
      t.events.removeEventListener?.(Component.INTERNAL_EVENT_UNLOCKED, this.componentUnlockEventHandler);
    }
    if (!this.disposed && t != null) {
      let r = [];
      for (this.interfaceStructList.mapStructsByImplementor(t, r); r.length > 0 && !t.disposed && !this.disposed;) {
        let a = r.pop();
        this.announceInterfaceAvailability(a.iid, t);
      }
      this.root.events.dispatchEvent?.(new FlashEvent(Component.COMPONENT_EVENT_UNLOCKED));
    }
  }, "componentUnlockEventHandler");
};
