var Shader;
var initShader = __esm(() => {
  "use strict";

  initEventEmitter();
  initUid();
  initWarn();
  initGlProgram();
  initBindGroup();
  initGpuProgram();
  initRendererType();
  initShaderOverrides();
  initUniformGroup();
  Shader = class Shader extends EventEmitter {
    static {
      __name(this, "Shader");
    }
    constructor(options) {
      super();
      this.uid = uid("shader");
      this._uniformBindMap = Object.create(null);
      this._ownedBindGroups = [];
      this._destroyed = false;
      let { gpuProgram, glProgram, groups, resources, compatibleRenderers, groupMap, overrides } = options;
      this._overrides = overrides ? ShaderOverrides.from(overrides) : null;
      this.gpuProgram = gpuProgram;
      this.glProgram = glProgram;
      if (compatibleRenderers === void 0) {
        compatibleRenderers = 0;
        if (gpuProgram) {
          compatibleRenderers |= RendererType.WEBGPU;
        }
        if (glProgram) {
          compatibleRenderers |= RendererType.WEBGL;
        }
      }
      this.compatibleRenderers = compatibleRenderers;
      let bindingsByName = {};
      if (groupMap)
        for (let groupName in groupMap)
          for (let bindingName in groupMap[groupName]) {
            let name = groupMap[groupName][bindingName];
            bindingsByName[name] = { group: Number(groupName), binding: Number(bindingName), name };
          }
      if (!resources && !groups) {
        resources = {};
      }
      if (resources && groups) throw new Error("[Shader] Cannot have both resources and groups");
      if (!gpuProgram && groups && !groupMap)
        throw new Error("[Shader] No group map or WebGPU shader provided - consider using resources instead.");
      if (gpuProgram && groups && !groupMap) {
        let groups = gpuProgram.structsAndGroups.groups;
        groupMap = {};
        groups.forEach((structGroup) => {
          groupMap[structGroup.group] = groupMap[structGroup.group] || {};
          groupMap[structGroup.group][structGroup.binding] = structGroup.name;
          bindingsByName[structGroup.name] = structGroup;
        });
      } else if (resources) {
        groups = {};
        if (!groupMap) {
          groupMap = {};
        }
        if (gpuProgram) {
          gpuProgram.structsAndGroups.groups.forEach((structGroup) => {
            groupMap[structGroup.group] = groupMap[structGroup.group] || {};
            groupMap[structGroup.group][structGroup.binding] = structGroup.name;
            bindingsByName[structGroup.name] = structGroup;
          });
        }
        let nextBinding = 0;
        for (let resourceName in resources)
          if (!bindingsByName[resourceName]) {
            if (gpuProgram && !glProgram) {
              warn(
                `[Shader] the resource '${resourceName}' matches no binding in the WGSL source \u2014 is the name correct?`,
              );
            }
            if (!groups[99]) {
              groups[99] = new BindGroup();
              this._ownedBindGroups.push(groups[99]);
            }
            bindingsByName[resourceName] = { group: 99, binding: nextBinding, name: resourceName };
            groupMap[99] = groupMap[99] || {};
            groupMap[99][nextBinding] = resourceName;
            nextBinding++;
          }
        for (let resourceKey in resources) {
          let resourceName = resourceKey;
          let resource = resources[resourceKey];
          if (!resource.source && !resource._resourceType) {
            resource = new UniformGroupExport(resource);
          }
          let bindingInfo = bindingsByName[resourceName];
          if (bindingInfo) {
            if (!groups[bindingInfo.group]) {
              groups[bindingInfo.group] = new BindGroup();
              this._ownedBindGroups.push(groups[bindingInfo.group]);
            }
            groups[bindingInfo.group].setResource(resource, bindingInfo.binding);
          }
        }
      }
      this.groups = groups;
      this._uniformBindMap = groupMap;
      this.resources = this._buildResourceAccessor(groups, bindingsByName);
    }
    addResource(resource, groupIndex, bindingIndex) {
      var bindMap;
      var groupBindings;
      if (!(bindMap = this._uniformBindMap)[groupIndex]) {
        bindMap[groupIndex] = {};
      }
      if (!(groupBindings = this._uniformBindMap[groupIndex])[bindingIndex]) {
        groupBindings[bindingIndex] = resource;
      }
      if (!this.groups[groupIndex]) {
        this.groups[groupIndex] = new BindGroup();
        this._ownedBindGroups.push(this.groups[groupIndex]);
      }
    }
    _buildResourceAccessor(groups, bindingsByName) {
      let accessor = {};
      for (let name in bindingsByName) {
        let bindingInfo = bindingsByName[name];
        Object.defineProperty(accessor, bindingInfo.name, {
          get() {
            let bindGroup = groups[bindingInfo.group];
            return bindGroup.getResource(bindGroup.layout ? bindGroup.layout[bindingInfo.name] : bindingInfo.binding);
          },
          set(resource) {
            let bindGroup = groups[bindingInfo.group];
            bindGroup.setResource(
              resource,
              bindGroup.layout ? bindGroup.layout[bindingInfo.name] : bindingInfo.binding,
            );
          },
        });
      }
      return accessor;
    }
    destroy(destroyPrograms = false) {
      if (!this._destroyed) {
        this._destroyed = true;
        this.emit("destroy", this);
        if (destroyPrograms) {
          this.gpuProgram?.destroy();
          this.glProgram?.destroy();
        }
        this.gpuProgram = null;
        this.glProgram = null;
        this.removeAllListeners();
        this._uniformBindMap = null;
        this._ownedBindGroups.forEach((bindGroup) => {
          bindGroup.destroy();
        });
        this._ownedBindGroups = null;
        this.resources = null;
        this.groups = null;
        this._overrides = null;
      }
    }
    static from(options) {
      let { gpu, gl, ...shaderOptions } = options;
      let gpuProgram;
      let glProgram;
      if (gpu) {
        gpuProgram = GpuProgram.from(gpu);
      }
      if (gl) {
        glProgram = GlProgramExport.from(gl);
      }
      return new Shader({ gpuProgram, glProgram, ...shaderOptions });
    }
  };
});
