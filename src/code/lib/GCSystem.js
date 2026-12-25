var GCSystem;
var gcSystemClass;
var initGCSystem = __esm(() => {
  "use strict";

  initExtensions();
  initCleanHash();
  GCSystem = class GCSystem {
    static {
      __name(this, "_GCSystem");
    }
    constructor(renderer) {
      this._managedResources = [];
      this._managedResourceHashes = [];
      this._managedCollections = [];
      this._ready = false;
      this._running = false;
      this._renderer = renderer;
    }
    init(options) {
      options = { ...GCSystem.defaultOptions, ...options };
      this.maxUnusedTime = options.gcMaxUnusedTime;
      this._frequency = options.gcFrequency;
      this.enabled = options.gcActive;
      this.now = performance.now();
    }
    get enabled() {
      return !!this._handler;
    }
    set enabled(value) {
      if (this.enabled !== value) {
        if (value) {
          this._handler = this._renderer.scheduler.repeat(
            () => {
              this._ready = true;
            },
            this._frequency,
            false,
          );
          this._collectionsHandler = this._renderer.scheduler.repeat(() => {
            for (let managedCollection of this._managedCollections) {
              let { context, collection, type } = managedCollection;
              if (type === "hash") {
                context[collection] = cleanHash(context[collection]);
              } else {
                context[collection] = cleanArray(context[collection]);
              }
            }
          }, this._frequency);
        } else {
          this._renderer.scheduler.cancel(this._handler);
          this._renderer.scheduler.cancel(this._collectionsHandler);
          this._handler = 0;
          this._collectionsHandler = 0;
        }
      }
    }
    prerender({ container }) {
      this.now = performance.now();
      container.renderGroup.gcTick = this._renderer.tick++;
      this._updateInstructionGCTick(container.renderGroup, container.renderGroup.gcTick);
    }
    postrender() {
      if (!(!this._ready || !this.enabled)) {
        this.run();
        this._ready = false;
      }
    }
    _updateInstructionGCTick(renderGroup, gcTick) {
      renderGroup.instructionSet.gcTick = gcTick;
      renderGroup.gcTick = gcTick;
      for (let childGroup of renderGroup.renderGroupChildren) this._updateInstructionGCTick(childGroup, gcTick);
    }
    addCollection(context, collection, type) {
      this._managedCollections.push({ context, collection, type });
    }
    addResource(resource, type) {
      if (resource._gcLastUsed !== -1) {
        resource._gcLastUsed = this.now;
        resource._onTouch?.(this.now);
        return;
      }
      let length = this._managedResources.length;
      resource._gcData = { index: length, type };
      resource._gcLastUsed = this.now;
      resource._onTouch?.(this.now);
      resource.once("unload", this.removeResource, this);
      this._managedResources.push(resource);
    }
    removeResource(resource) {
      let gcData = resource._gcData;
      if (!gcData) return;
      let index = gcData.index;
      let lastIndex = this._managedResources.length - 1;
      if (this._running) this._managedResources[index] = null;
      else {
        if (index !== lastIndex) {
          let lastResource = this._managedResources[lastIndex];
          this._managedResources[index] = lastResource;
          lastResource._gcData.index = index;
        }
        this._managedResources.length--;
      }
      resource._gcData = null;
      resource._gcLastUsed = -1;
    }
    addResourceHash(context, hash, type, priority = 0) {
      this._managedResourceHashes.push({ context, hash, type, priority });
      this._managedResourceHashes.sort((a, b) => a.priority - b.priority);
    }
    run() {
      if (this._running) return;
      let now = performance.now();
      let managedResourceHashes = this._managedResourceHashes;
      let managedResources = this._managedResources;
      this._running = true;
      try {
        for (let resourceHash of managedResourceHashes) this.runOnHash(resourceHash, now);
        let length = managedResources.length;
        for (let i = 0; i < length; i++) {
          let resource = managedResources[i];
          if (resource) {
            this.runOnResource(resource, now);
          }
        }
      } finally {
        let writeIndex = 0;
        for (let i = 0; i < managedResources.length; i++) {
          let resource = managedResources[i];
          if (resource) {
            if (writeIndex !== i) {
              managedResources[writeIndex] = resource;
              resource._gcData.index = writeIndex;
            }
            writeIndex++;
          }
        }
        managedResources.length = writeIndex;
        this._running = false;
      }
    }
    updateRenderableGCTick(renderable, now) {
      let renderGroup = renderable.renderGroup ?? renderable.parentRenderGroup;
      let gcTick = renderGroup?.instructionSet?.gcTick ?? -1;
      if ((renderGroup?.gcTick ?? 0) === gcTick) {
        renderable._gcLastUsed = now;
        renderable._onTouch?.(now);
      }
    }
    runOnResource(resource, now) {
      if (resource._gcData.type === "renderable") {
        this.updateRenderableGCTick(resource, now);
      }
      !(now - resource._gcLastUsed < this.maxUnusedTime || !resource.autoGarbageCollect) &&
        (resource.off("unload", this.removeResource, this), resource.unload(), this.removeResource(resource));
    }
    _createHashClone(hash, stopKey) {
      let clone = Object.create(null);
      for (let key in hash) {
        if (key === stopKey) break;
        if (hash[key] !== null) {
          clone[key] = hash[key];
        }
      }
      return clone;
    }
    runOnHash(entry, now) {
      let { context, hash, type } = entry;
      let items = context[hash];
      let clone = null;
      let nullCount = 0;
      for (let key in items) {
        let item = items[key];
        if (item === null) {
          nullCount++;
          if (nullCount === 1e4 && !clone) {
            clone = this._createHashClone(items, key);
          }
          continue;
        }
        if (item._gcLastUsed === -1) {
          item._gcLastUsed = now;
          item._onTouch?.(now);
          if (clone) {
            clone[key] = item;
          }
          continue;
        }
        if (type === "renderable") {
          this.updateRenderableGCTick(item, now);
        }
        if (!(now - item._gcLastUsed < this.maxUnusedTime) && item.autoGarbageCollect) {
          if (type === "renderable") {
            let renderable = item;
            let renderGroup = renderable.renderGroup ?? renderable.parentRenderGroup;
            if (renderGroup) {
              renderGroup.structureDidChange = true;
            }
          }
          item.unload();
          item._gcData = null;
          item._gcLastUsed = -1;
          if (!clone) {
            if (nullCount + 1 !== 1e4) {
              items[key] = null;
              nullCount++;
            } else {
              clone = this._createHashClone(items, key);
            }
          }
        } else if (clone) {
          clone[key] = item;
        }
      }
      if (clone) {
        context[hash] = clone;
      }
    }
    destroy() {
      this.enabled = false;
      this._managedResources.forEach((resource) => {
        resource?.off("unload", this.removeResource, this);
      });
      this._managedResources.length = 0;
      this._managedResourceHashes.length = 0;
      this._managedCollections.length = 0;
      this._renderer = null;
    }
  };
  GCSystem.extension = {
    type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem, ExtensionType.CanvasSystem],
    name: "gc",
    priority: 0,
  };
  GCSystem.defaultOptions = { gcActive: true, gcMaxUnusedTime: 6e4, gcFrequency: 3e4 };
  gcSystemClass = GCSystem;
});
