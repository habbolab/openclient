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
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags | Component.COMPONENT_FLAG_CONTEXT, assetLibraryCollection);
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
    for (let component of this._components)
      if (component !== this) {
        component.purge();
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
  error(lastError, critical, category = -1, error = null) {
    this._lastError = lastError;
    this.events.dispatchEvent?.(
      new CoreErrorEvent(Component.COMPONENT_EVENT_ERROR, lastError, critical, category, error),
    );
    return false;
  }
  getLastErrorMessage() {
    return this._lastError;
  }
  loadFromFile(urlRequest, loaderContext) {
    let existingLoader = this._loaders.find((loader) => loader.url === urlRequest.url);
    if (existingLoader != null) return existingLoader;
    let libraryLoader = new LibraryLoader(loaderContext, false, this._debug);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_COMPLETE, this.loadReadyHandler);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_ERROR, this.loadErrorHandler);
    libraryLoader.addEventListener(LibraryLoaderEvent.LIBRARY_LOADER_EVENT_DEBUG, this.loadDebugHandler);
    libraryLoader.load(urlRequest);
    this._loaders.push(libraryLoader);
    return libraryLoader;
  }
  prepareAssetLibrary(manifest, resource) {
    return this.assets.loadFromResource(manifest, resource);
  }
  prepareComponent(resource, flags = 0, applicationDomain = null) {
    let domain = applicationDomain ?? { getDefinition: __name((name) => null, "getDefinition") };
    let manifestXml = this.getManifestXml(resource);
    if (manifestXml == null) return null;
    let componentNodes = manifestXml.child("component");
    let preparedComponent = null;
    for (let componentNode of componentNodes.toArray()) {
      let componentXml = componentNode;
      let className = String(componentXml.attribute("class"));
      let definition = domain.getDefinition(className) ?? getDefinitionByName(className);
      if (definition == null) {
        this.error(`Invalid component class ${className}!`, true, Core.ERROR_CATEGORY_PREPARE_COMPONENT);
        return null;
      }
      let assetLibrary = null;
      let assetsXml = componentXml.child("assets");
      let aliasesXml = componentXml.child("aliases");
      if (assetsXml.length() > 0) {
        let manifestXml = xmlFactory("<manifest><library /></manifest>");
        let libraryXml = manifestXml.child("library").toArray()[0];
        libraryXml.appendChild(assetsXml.toString());
        if (aliasesXml.length() > 0) {
          libraryXml.appendChild(aliasesXml.toString());
        }
        assetLibrary = new AssetLibrary(`_assets@${className}`, manifestXml);
        assetLibrary.loadFromResource(manifestXml, resource);
      }
      let component = assetLibrary == null ? new definition(this, flags) : new definition(this, flags, assetLibrary);
      if (assetLibrary != null && component.assets !== assetLibrary) {
        assetLibrary.dispose();
        this.error(
          `Component "${className}" did not save provided asset library!`,
          true,
          Core.ERROR_CATEGORY_PREPARE_COMPONENT,
        );
        return null;
      }
      let interfacesXml = componentXml.child("interface");
      let identifiers = [];
      for (let interfaceXml of interfacesXml.toArray()) {
        let interfaceId = String(interfaceXml.attribute("iid"));
        let definition = domain.getDefinition(interfaceId) ?? getDefinitionByName(interfaceId);
        if (definition == null)
          throw new InvalidComponentException(`Identifier class defined in manifest not found: ${interfaceId}`);
        let identifier = new definition();
        if (component.interfaceStructList.find(identifier) == null) {
          component.interfaceStructList.insert(new InterfaceStruct(identifier, component));
        }
        identifiers.push(identifier);
      }
      this.attachComponent(component, identifiers);
      preparedComponent = component;
    }
    return preparedComponent;
  }
  attachComponent(component, identifiers) {
    if (this._components.includes(component)) {
      this.error(`Component ${String(component)} already attached to context!`, false);
      return;
    }
    this._components.push(component);
    if (component.locked) {
      component.events.addEventListener?.(Component.COMPONENT_EVENT_UNLOCKED, this.componentUnlockEventHandler);
      component.events.addEventListener?.(Component.INTERNAL_EVENT_UNLOCKED, this.componentUnlockEventHandler);
    }
    for (let identifier of identifiers) {
      if (component.interfaceStructList.find(identifier) == null) {
        component.interfaceStructList.insert(new InterfaceStruct(identifier, component));
      }
      this.interfaceStructList.insert(new InterfaceStruct(identifier, component));
    }
    if (!component.locked)
      for (let identifier of identifiers)
        if (this.hasQueueForInterface(identifier)) {
          this.announceInterfaceAvailability(identifier, component);
        }
  }
  detachComponent(component) {
    let structIndex = this.interfaceStructList.getIndexByImplementor(component);
    for (; structIndex >= 0;) {
      this.interfaceStructList.remove(structIndex);
      structIndex = this.interfaceStructList.getIndexByImplementor(component);
    }
    let index = this._components.indexOf(component);
    if (index >= 0) {
      this._components.splice(index, 1);
      component.events.removeEventListener?.(Component.COMPONENT_EVENT_UNLOCKED, this.componentUnlockEventHandler);
      component.events.removeEventListener?.(Component.INTERNAL_EVENT_UNLOCKED, this.componentUnlockEventHandler);
    }
  }
  queueInterface(identifier, callback = null) {
    let structByInterface = this.interfaceStructList.getStructByInterface(identifier);
    if (structByInterface != null) {
      if (structByInterface.unknown === this && structByInterface.iis === getQualifiedClassName(identifier))
        return super.queueInterface(identifier, callback);
      let unknown = structByInterface.unknown?.queueInterface(identifier, callback);
      if (unknown != null) return unknown;
    }
    if (callback != null) {
      this.addQueueeForInterface(identifier, callback);
      if (this.context != null && this.context !== this) {
        this.context.queueInterface(identifier, this.onParentInterfaceAvailable);
      }
    }
    return null;
  }
  registerUpdateReceiver(receiver, priority) {
    if (this.root !== this) {
      this.root.registerUpdateReceiver(receiver, priority);
    }
  }
  removeUpdateReceiver(receiver) {
    if (this.root !== this) {
      this.root.removeUpdateReceiver(receiver);
    }
  }
  dispose() {
    if (!this.disposed) {
      // patch 079-ticket-later
      for (; this._components.length > 0;) {
        let disposedComponent = this._components.pop();
        if (
          disposedComponent?.allRequiredDependenciesInjected === false &&
          !(disposedComponent instanceof ComponentContext)
        )
          Component.prototype.dispose.call(disposedComponent);
        else disposedComponent?.dispose();
      }
      // end patch 079-ticket-later
      for (; this._queuees.length > 0;) this._queuees.pop()?.dispose();
      for (; this._loaders.length > 0;) {
        let loader = this._loaders.shift();
        this.removeLibraryLoader(loader);
      }
      this._linkEventTrackers = [];
      super.dispose();
    }
  }
  toXMLString(indent = 0) {
    let tabs = "	".repeat(indent);
    let qualifiedClassName = getQualifiedClassName(this);
    let xml = `${tabs}<context class="${qualifiedClassName}" >
`;
    let structs = [];
    let structCount = this.interfaceStructList.mapStructsByImplementor(this, structs);
    for (let i = 0; i < structCount; i++) {
      let struct = structs[i];
      xml += `${tabs}	<interface iid="${struct.iis}" refs="${struct.references}"/>
`;
    }
    for (let component of this._components)
      if (component !== this) {
        xml += component.toXMLString(indent + 1);
      }
    xml += `${tabs}</context>
`;
    return xml;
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
  createLinkEvent(link) {
    for (let tracker of this._linkEventTrackers)
      if (tracker.linkPattern.length === 0 || link.startsWith(tracker.linkPattern)) {
        tracker.linkReceived(link);
      }
  }
  get linkEventTrackers() {
    return this._linkEventTrackers;
  }
  addQueueeForInterface(identifier, callback) {
    let queue = this.getQueueForInterface(identifier);
    if (queue == null) {
      queue = new ComponentInterfaceQueue(identifier);
      this._queuees.push(queue);
    }
    queue.receivers.unshift(callback);
  }
  hasQueueForInterface(identifier) {
    return this.getQueueForInterface(identifier) != null;
  }
  getQueueForInterface(identifier) {
    let qualifiedClassName = getQualifiedClassName(identifier);
    return this._queuees.find((queue) => getQualifiedClassName(queue.identifier) === qualifiedClassName) ?? null;
  }
  announceInterfaceAvailability(identifier, component) {
    let queueForInterface = this.getQueueForInterface(identifier);
    if (queueForInterface != null)
      for (; queueForInterface.receivers.length > 0;) {
        let receiver = queueForInterface.receivers.pop();
        let unknown = component.queueInterface(identifier);
        if (unknown == null) {
          this.error(
            `Interface ${String(identifier)} still unavailable!`,
            true,
            Core.ERROR_CATEGORY_INTERFACE_AVAILABILITY,
          );
        }
        receiver?.(identifier, unknown);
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
  getManifestXml(resource) {
    try {
      let manifest = resource.manifest;
      if (manifest != null && typeof manifest == "object" && "toXMLString" in manifest) return manifest;
      if (typeof manifest == "function") {
        let byteArray = new manifest();
        return xmlFactory(byteArray.readUTFBytes(byteArray.length));
      }
    } catch {
      return null;
    }
    return null;
  }
  loadReadyHandler = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.removeLibraryLoader(target);
      this.prepareComponent(target.resource, Component.COMPONENT_FLAG_NULL, target.domain);
    }
  }, "loadReadyHandler");
  loadErrorHandler = __name((event) => {
    let target = event.target;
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
  loadDebugHandler = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.debug(target.getLastDebugMessage());
    }
  }, "loadDebugHandler");
  onParentInterfaceAvailable = __name((identifier, unknown) => {
    if (unknown instanceof Component) {
      this.announceInterfaceAvailability(identifier, unknown);
    }
  }, "onParentInterfaceAvailable");
  componentUnlockEventHandler = __name((event) => {
    let unknown = event.unknown;
    if (unknown != null && !unknown.disposed) {
      unknown.events.removeEventListener?.(Component.COMPONENT_EVENT_UNLOCKED, this.componentUnlockEventHandler);
      unknown.events.removeEventListener?.(Component.INTERNAL_EVENT_UNLOCKED, this.componentUnlockEventHandler);
    }
    if (!this.disposed && unknown != null) {
      let structs = [];
      for (
        this.interfaceStructList.mapStructsByImplementor(unknown, structs);
        structs.length > 0 && !unknown.disposed && !this.disposed;
      ) {
        let struct = structs.pop();
        this.announceInterfaceAvailability(struct.iid, unknown);
      }
      this.root.events.dispatchEvent?.(new FlashEvent(Component.COMPONENT_EVENT_UNLOCKED));
    }
  }, "componentUnlockEventHandler");
};
