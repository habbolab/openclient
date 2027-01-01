var GpuBindGroupEntry;
var GpuBindGroupEntry_;
var BindGroupSystem;
var initBindGroupSystem = __esm(() => {
  "use strict";

  initExtensions();
  GpuBindGroupEntry = 0;
  GpuBindGroupEntry_ = class {
    static {
      __name(this, "GpuBindGroupEntry");
    }
    constructor(gpuBindGroup, gcLastUsed, keyLow, keyHigh, layoutKey, cacheId) {
      this.autoGarbageCollect = true;
      this._gpuData = null;
      this.gpuBindGroup = gpuBindGroup;
      this._gcLastUsed = gcLastUsed;
      this.keyLow = keyLow;
      this.keyHigh = keyHigh;
      this.layoutKey = layoutKey;
      this.cacheId = cacheId;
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
      this._cacheId = 0;
      this._renderer = renderer;
      renderer.gc.addResourceHash(this, "_hash", "resource");
      renderer.gc.addCollection(this, "_hash", "hash");
    }
    contextChange(gpu) {
      this._gpu = gpu;
      this._cacheId = ++GpuBindGroupEntry;
      this._hash = Object.create(null);
    }
    getBindGroup(e, program, groupIndex) {
      let a = (program._layoutKey << 4) | groupIndex;
      let n = e._gpuEntry;
      if (n !== null && e._gpuEntryLayoutKey === a && n.gpuBindGroup !== null && n.cacheId === this._cacheId) {
        n._gcLastUsed = this._renderer.gc.now;
        return n.gpuBindGroup;
      }
      let keyLow = e._keyLow;
      let keyHigh = e._keyHigh;
      let c = (keyLow ^ Math.imul(a + 1, 2654435761)) & 1073741823;
      n = this._hash[c];
      if (!n || n.keyLow !== keyLow || n.keyHigh !== keyHigh || n.layoutKey !== a) {
        let f = `${keyLow}:${keyHigh}:${a}`;
        if (n) {
          c = f;
        }
        n = this._hash[f];
      }
      if (n) n._gcLastUsed = this._renderer.gc.now;
      else {
        let f = this._createBindGroup(e, program, groupIndex);
        n = new GpuBindGroupEntry_(f, this._renderer.gc.now, keyLow, keyHigh, a, this._cacheId);
        this._hash[c] = n;
      }
      e._gpuEntry = n;
      e._gpuEntryLayoutKey = a;
      return n.gpuBindGroup;
    }
    _createBindGroup(e, program, groupIndex) {
      let device = this._gpu.device;
      let layout = program.layout[groupIndex];
      let layout2 = e.layout;
      let entries = [];
      let renderer = this._renderer;
      for (let name in layout) {
        let resource = e.resources[layout2 ? layout2[name] : layout[name]];
        if (!resource || resource.destroyed)
          throw new Error(
            `[BindGroup] no usable resource for the shader's '${name}' binding: it was never set, was destroyed while a shader still uses it, or is missing from the bind group's layout.`,
          );
        let gpuResource;
        if (resource._resourceType === "uniformGroup") {
          let uniformGroup = resource;
          renderer.ubo.updateUniformGroup(uniformGroup);
          let buffer = uniformGroup.buffer;
          gpuResource = { buffer: renderer.buffer.getGPUBuffer(buffer), offset: 0, size: buffer.descriptor.size };
        } else if (resource._resourceType === "buffer") {
          let buffer = resource;
          gpuResource = { buffer: renderer.buffer.getGPUBuffer(buffer), offset: 0, size: buffer.descriptor.size };
        } else if (resource._resourceType === "bufferResource") {
          let bufferResource = resource;
          gpuResource = {
            buffer: renderer.buffer.getGPUBuffer(bufferResource.buffer),
            offset: bufferResource.offset,
            size: bufferResource.size,
          };
        } else if (resource._resourceType === "textureSampler") {
          let sampler = resource;
          gpuResource = renderer.texture.getGpuSampler(sampler);
        } else if (resource._resourceType === "textureSource") {
          let textureSource = resource;
          gpuResource = renderer.texture.getTextureView(textureSource);
        } else if (resource._resourceType === "textureView") {
          let textureView = resource;
          gpuResource = renderer.texture.getTextureView(textureView.source, textureView.viewDescriptor);
        }
        entries.push({ binding: layout[name], resource: gpuResource });
      }
      let bindGroupLayout = renderer.shader.getProgramData(program).bindGroups[groupIndex];
      return device.createBindGroup({ layout: bindGroupLayout, entries });
    }
    destroy() {
      this._hash = null;
      this._renderer = null;
    }
  };
  BindGroupSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "bindGroup" };
});
