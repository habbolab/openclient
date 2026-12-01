var GpuBindGroupEntry;
var BindGroupSystem;
var initBindGroupSystem = __esm(() => {
  "use strict";

  initExtensions();
  GpuBindGroupEntry = class {
    static {
      __name(this, "GpuBindGroupEntry");
    }
    constructor(e, t) {
      this.autoGarbageCollect = true;
      this._gpuData = null;
      this.gpuBindGroup = e;
      this._gcLastUsed = t;
    }
    unload() {
      this.gpuBindGroup = null;
    }
  };
  BindGroupSystem = class {
    static {
      __name(this, "BindGroupSystem");
    }
    constructor(e) {
      this._hash = Object.create(null);
      this._renderer = e;
      e.gc.addResourceHash(this, "_hash", "resource");
      e.gc.addCollection(this, "_hash", "hash");
    }
    contextChange(e) {
      this._gpu = e;
      this._hash = Object.create(null);
    }
    getBindGroup(e, t, r) {
      let a = `${e._key}:${(t._layoutKey << 4) | r}`;
      let s = this._hash[a];
      return s ? ((s._gcLastUsed = this._renderer.gc.now), s.gpuBindGroup) : this._createBindGroup(a, e, t, r);
    }
    _createBindGroup(e, t, r, a) {
      let s = this._gpu.device;
      let o = r.layout[a];
      let d = [];
      let c = this._renderer;
      for (let b in o) {
        let _ = t.resources[b] ?? t.resources[o[b]];
        if (!_ || _.destroyed)
          throw new Error(
            `[BindGroup] the resource bound as '${b}' was destroyed while a shader still uses it. Remove it from the shader before destroying it.`,
          );
        let u;
        if (_._resourceType === "uniformGroup") {
          let p = _;
          c.ubo.updateUniformGroup(p);
          let m = p.buffer;
          u = { buffer: c.buffer.getGPUBuffer(m), offset: 0, size: m.descriptor.size };
        } else if (_._resourceType === "buffer") {
          let p = _;
          u = { buffer: c.buffer.getGPUBuffer(p), offset: 0, size: p.descriptor.size };
        } else if (_._resourceType === "bufferResource") {
          let p = _;
          u = { buffer: c.buffer.getGPUBuffer(p.buffer), offset: p.offset, size: p.size ?? p.buffer.descriptor.size };
        } else if (_._resourceType === "textureSampler") {
          let p = _;
          u = c.texture.getGpuSampler(p);
        } else if (_._resourceType === "textureSource") {
          let p = _;
          u = c.texture.getTextureView(p);
        } else if (_._resourceType === "textureView") {
          let p = _;
          u = c.texture.getTextureView(p.source, p.viewDescriptor);
        }
        d.push({ binding: o[b], resource: u });
      }
      let f = c.shader.getProgramData(r).bindGroups[a];
      let l = s.createBindGroup({ layout: f, entries: d });
      this._hash[e] = new GpuBindGroupEntry(l, c.gc.now);
      return l;
    }
    destroy() {
      this._hash = null;
      this._renderer = null;
    }
  };
  BindGroupSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "bindGroup" };
});
