var GpuBindGroupEntry;
var BindGroupSystem;
var initBindGroupSystem = __esm(() => {
  "use strict";

  initExtensions();
  GpuBindGroupEntry = class {
    static {
      __name(this, "GpuBindGroupEntry");
    }
    constructor(gpuBindGroup, gcLastUsed) {
      this.autoGarbageCollect = true;
      this._gpuData = null;
      this.gpuBindGroup = gpuBindGroup;
      this._gcLastUsed = gcLastUsed;
    }
    unload() {
      this.gpuBindGroup = null;
    }
  };
  BindGroupSystem = class {
    static {
      __name(this, "BindGroupSystem");
    }
    constructor(renderer) {
      this._hash = Object.create(null);
      this._renderer = renderer;
      renderer.gc.addResourceHash(this, "_hash", "resource");
      renderer.gc.addCollection(this, "_hash", "hash");
    }
    contextChange(gpu) {
      this._gpu = gpu;
      this._hash = Object.create(null);
    }
    getBindGroup(e, t, r) {
      let a = `${e._key}:${(t._layoutKey << 4) | r}`;
      let s = this._hash[a];
      return s ? ((s._gcLastUsed = this._renderer.gc.now), s.gpuBindGroup) : this._createBindGroup(a, e, t, r);
    }
    _createBindGroup(e, t, r, a) {
      let device = this._gpu.device;
      let o = r.layout[a];
      let d = [];
      let renderer = this._renderer;
      for (let b in o) {
        let _ = t.resources[b] ?? t.resources[o[b]];
        if (!_ || _.destroyed)
          throw new Error(
            `[BindGroup] the resource bound as '${b}' was destroyed while a shader still uses it. Remove it from the shader before destroying it.`,
          );
        let u;
        if (_._resourceType === "uniformGroup") {
          let p = _;
          renderer.ubo.updateUniformGroup(p);
          let buffer = p.buffer;
          u = { buffer: renderer.buffer.getGPUBuffer(buffer), offset: 0, size: buffer.descriptor.size };
        } else if (_._resourceType === "buffer") {
          let p = _;
          u = { buffer: renderer.buffer.getGPUBuffer(p), offset: 0, size: p.descriptor.size };
        } else if (_._resourceType === "bufferResource") {
          let p = _;
          u = {
            buffer: renderer.buffer.getGPUBuffer(p.buffer),
            offset: p.offset,
            size: p.size ?? p.buffer.descriptor.size,
          };
        } else if (_._resourceType === "textureSampler") {
          let p = _;
          u = renderer.texture.getGpuSampler(p);
        } else if (_._resourceType === "textureSource") {
          let p = _;
          u = renderer.texture.getTextureView(p);
        } else if (_._resourceType === "textureView") {
          let p = _;
          u = renderer.texture.getTextureView(p.source, p.viewDescriptor);
        }
        d.push({ binding: o[b], resource: u });
      }
      let f = renderer.shader.getProgramData(r).bindGroups[a];
      let bindGroup = device.createBindGroup({ layout: f, entries: d });
      this._hash[e] = new GpuBindGroupEntry(bindGroup, renderer.gc.now);
      return bindGroup;
    }
    destroy() {
      this._hash = null;
      this._renderer = null;
    }
  };
  BindGroupSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "bindGroup" };
});
