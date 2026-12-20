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
    getBindGroup(bindGroup, program, groupIndex) {
      let key = `${bindGroup._key}:${(program._layoutKey << 4) | groupIndex}`;
      let entry = this._hash[key];
      return entry
        ? ((entry._gcLastUsed = this._renderer.gc.now), entry.gpuBindGroup)
        : this._createBindGroup(key, bindGroup, program, groupIndex);
    }
    _createBindGroup(key, sourceGroup, program, groupIndex) {
      let device = this._gpu.device;
      let layout = program.layout[groupIndex];
      let entries = [];
      let renderer = this._renderer;
      for (let name in layout) {
        let resource = sourceGroup.resources[name] ?? sourceGroup.resources[layout[name]];
        if (!resource || resource.destroyed)
          throw new Error(
            `[BindGroup] the resource bound as '${name}' was destroyed while a shader still uses it. Remove it from the shader before destroying it.`,
          );
        let gpuResource;
        if (resource._resourceType === "uniformGroup") {
          let p = resource;
          renderer.ubo.updateUniformGroup(p);
          let buffer = p.buffer;
          gpuResource = { buffer: renderer.buffer.getGPUBuffer(buffer), offset: 0, size: buffer.descriptor.size };
        } else if (resource._resourceType === "buffer") {
          let p = resource;
          gpuResource = { buffer: renderer.buffer.getGPUBuffer(p), offset: 0, size: p.descriptor.size };
        } else if (resource._resourceType === "bufferResource") {
          let p = resource;
          gpuResource = {
            buffer: renderer.buffer.getGPUBuffer(p.buffer),
            offset: p.offset,
            size: p.size ?? p.buffer.descriptor.size,
          };
        } else if (resource._resourceType === "textureSampler") {
          let p = resource;
          gpuResource = renderer.texture.getGpuSampler(p);
        } else if (resource._resourceType === "textureSource") {
          let p = resource;
          gpuResource = renderer.texture.getTextureView(p);
        } else if (resource._resourceType === "textureView") {
          let p = resource;
          gpuResource = renderer.texture.getTextureView(p.source, p.viewDescriptor);
        }
        entries.push({ binding: layout[name], resource: gpuResource });
      }
      let bindGroupLayout = renderer.shader.getProgramData(program).bindGroups[groupIndex];
      let bindGroup = device.createBindGroup({ layout: bindGroupLayout, entries });
      this._hash[key] = new GpuBindGroupEntry(bindGroup, renderer.gc.now);
      return bindGroup;
    }
    destroy() {
      this._hash = null;
      this._renderer = null;
    }
  };
  BindGroupSystem.extension = { type: [ExtensionType.WebGPUSystem], name: "bindGroup" };
});
