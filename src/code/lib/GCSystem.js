var GCSystem;
var ___Ke;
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
    init(e) {
      e = { ...GCSystem.defaultOptions, ...e };
      this.maxUnusedTime = e.gcMaxUnusedTime;
      this._frequency = e.gcFrequency;
      this.enabled = e.gcActive;
      this.now = performance.now();
    }
    get enabled() {
      return !!this._handler;
    }
    set enabled(e) {
      if (this.enabled !== e) {
        if (e) {
          this._handler = this._renderer.scheduler.repeat(
            () => {
              this._ready = true;
            },
            this._frequency,
            false,
          );
          this._collectionsHandler = this._renderer.scheduler.repeat(() => {
            for (let t of this._managedCollections) {
              let { context: r, collection: a, type: s } = t;
              if (s === "hash") {
                r[a] = cleanHash(r[a]);
              } else {
                r[a] = cleanArray(r[a]);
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
    prerender({ container: e }) {
      this.now = performance.now();
      e.renderGroup.gcTick = this._renderer.tick++;
      this._updateInstructionGCTick(e.renderGroup, e.renderGroup.gcTick);
    }
    postrender() {
      if (!(!this._ready || !this.enabled)) {
        this.run();
        this._ready = false;
      }
    }
    _updateInstructionGCTick(e, t) {
      e.instructionSet.gcTick = t;
      e.gcTick = t;
      for (let r of e.renderGroupChildren) this._updateInstructionGCTick(r, t);
    }
    addCollection(context, collection, type) {
      this._managedCollections.push({ context, collection, type });
    }
    addResource(e, type) {
      if (e._gcLastUsed !== -1) {
        e._gcLastUsed = this.now;
        e._onTouch?.(this.now);
        return;
      }
      let length = this._managedResources.length;
      e._gcData = { index: length, type };
      e._gcLastUsed = this.now;
      e._onTouch?.(this.now);
      e.once("unload", this.removeResource, this);
      this._managedResources.push(e);
    }
    removeResource(e) {
      let gcData = e._gcData;
      if (!gcData) return;
      let index = gcData.index;
      let a = this._managedResources.length - 1;
      if (this._running) this._managedResources[index] = null;
      else {
        if (index !== a) {
          let s = this._managedResources[a];
          this._managedResources[index] = s;
          s._gcData.index = index;
        }
        this._managedResources.length--;
      }
      e._gcData = null;
      e._gcLastUsed = -1;
    }
    addResourceHash(context, hash, type, priority = 0) {
      this._managedResourceHashes.push({ context, hash, type, priority });
      this._managedResourceHashes.sort((s, o) => s.priority - o.priority);
    }
    run() {
      if (this._running) return;
      let e = performance.now();
      let managedResourceHashes = this._managedResourceHashes;
      let managedResources = this._managedResources;
      this._running = true;
      try {
        for (let s of managedResourceHashes) this.runOnHash(s, e);
        let length = managedResources.length;
        for (let i = 0; i < length; i++) {
          let o = managedResources[i];
          if (o) {
            this.runOnResource(o, e);
          }
        }
      } finally {
        let a = 0;
        for (let i = 0; i < managedResources.length; i++) {
          let o = managedResources[i];
          if (o) {
            if (a !== i) {
              managedResources[a] = o;
              o._gcData.index = a;
            }
            a++;
          }
        }
        managedResources.length = a;
        this._running = false;
      }
    }
    updateRenderableGCTick(e, t) {
      let renderGroup = e.renderGroup ?? e.parentRenderGroup;
      let gcTick = renderGroup?.instructionSet?.gcTick ?? -1;
      if ((renderGroup?.gcTick ?? 0) === gcTick) {
        e._gcLastUsed = t;
        e._onTouch?.(t);
      }
    }
    runOnResource(e, t) {
      if (e._gcData.type === "renderable") {
        this.updateRenderableGCTick(e, t);
      }
      !(t - e._gcLastUsed < this.maxUnusedTime || !e.autoGarbageCollect) &&
        (e.off("unload", this.removeResource, this), e.unload(), this.removeResource(e));
    }
    _createHashClone(e, t) {
      let r = Object.create(null);
      for (let a in e) {
        if (a === t) break;
        if (e[a] !== null) {
          r[a] = e[a];
        }
      }
      return r;
    }
    runOnHash(e, t) {
      let { context: r, hash: a, type: s } = e;
      let o = r[a];
      let d = null;
      let c = 0;
      for (let f in o) {
        let l = o[f];
        if (l === null) {
          c++;
          if (c === 1e4 && !d) {
            d = this._createHashClone(o, f);
          }
          continue;
        }
        if (l._gcLastUsed === -1) {
          l._gcLastUsed = t;
          l._onTouch?.(t);
          if (d) {
            d[f] = l;
          }
          continue;
        }
        if (s === "renderable") {
          this.updateRenderableGCTick(l, t);
        }
        if (!(t - l._gcLastUsed < this.maxUnusedTime) && l.autoGarbageCollect) {
          if (s === "renderable") {
            let _ = l;
            let renderGroup = _.renderGroup ?? _.parentRenderGroup;
            if (renderGroup) {
              renderGroup.structureDidChange = true;
            }
          }
          l.unload();
          l._gcData = null;
          l._gcLastUsed = -1;
          if (!d) {
            if (c + 1 !== 1e4) {
              o[f] = null;
              c++;
            } else {
              d = this._createHashClone(o, f);
            }
          }
        } else if (d) {
          d[f] = l;
        }
      }
      if (d) {
        r[a] = d;
      }
    }
    destroy() {
      this.enabled = false;
      this._managedResources.forEach((e) => {
        e?.off("unload", this.removeResource, this);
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
  ___Ke = GCSystem;
});
