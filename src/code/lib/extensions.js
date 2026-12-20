var ExtensionType;
var normalizeExtension;
var normalizeExtensionPriority;
var extensions;
var initExtensions = __esm(() => {
  "use strict";

  ExtensionType = ((i) => {
    i.Application = "application";
    i.WebGLPipes = "webgl-pipes";
    i.WebGLPipesAdaptor = "webgl-pipes-adaptor";
    i.WebGLSystem = "webgl-system";
    i.WebGLLoader = "webgl-loader";
    i.WebGPUPipes = "webgpu-pipes";
    i.WebGPUPipesAdaptor = "webgpu-pipes-adaptor";
    i.WebGPUSystem = "webgpu-system";
    i.WebGPULoader = "webgpu-loader";
    i.CanvasSystem = "canvas-system";
    i.CanvasPipesAdaptor = "canvas-pipes-adaptor";
    i.CanvasPipes = "canvas-pipes";
    i.CanvasLoader = "canvas-loader";
    i.Asset = "asset";
    i.LoadParser = "load-parser";
    i.ResolveParser = "resolve-parser";
    i.CacheParser = "cache-parser";
    i.DetectionParser = "detection-parser";
    i.MaskEffect = "mask-effect";
    i.BlendMode = "blend-mode";
    i.TextureSource = "texture-source";
    i.TextureUploaderWebGL = "texture-uploader-webgl";
    i.TextureUploaderWebGPU = "texture-uploader-webgpu";
    i.Environment = "environment";
    i.ShapeBuilder = "shape-builder";
    i.Batcher = "batcher";
    return i;
  })(ExtensionType || {});
  normalizeExtension = __name((i) => {
    if (typeof i == "function" || (typeof i == "object" && i.extension)) {
      if (!i.extension) throw new Error("Extension class must have an extension object");
      i = { ...(typeof i.extension != "object" ? { type: i.extension } : i.extension), ref: i };
    }
    if (typeof i == "object") i = { ...i };
    else throw new Error("Invalid extension type");
    if (typeof i.type == "string") {
      i.type = [i.type];
    }
    return i;
  }, "normalizeExtension");
  normalizeExtensionPriority = __name((i, e) => normalizeExtension(i).priority ?? e, "normalizeExtensionPriority");
  extensions = {
    _addHandlers: {},
    _removeHandlers: {},
    _queue: {},
    remove(...i) {
      i.map(normalizeExtension).forEach((e) => {
        e.type.forEach((t) => this._removeHandlers[t]?.(e));
      });
      return this;
    },
    add(...i) {
      i.map(normalizeExtension).forEach((e) => {
        e.type.forEach((t) => {
          let addHandlers = this._addHandlers;
          let queue = this._queue;
          if (addHandlers[t]) {
            addHandlers[t]?.(e);
          } else {
            queue[t] = queue[t] || [];
            queue[t]?.push(e);
          }
        });
      });
      return this;
    },
    handle(i, e, t) {
      let addHandlers = this._addHandlers;
      let removeHandlers = this._removeHandlers;
      if (addHandlers[i] || removeHandlers[i]) throw new Error(`Extension type ${i} already has a handler`);
      addHandlers[i] = e;
      removeHandlers[i] = t;
      let queue = this._queue;
      if (queue[i]) {
        queue[i]?.forEach((o) => e(o));
        delete queue[i];
      }
      return this;
    },
    handleByMap(i, e) {
      return this.handle(
        i,
        (t) => {
          if (t.name) {
            e[t.name] = t.ref;
          }
        },
        (t) => {
          if (t.name) {
            delete e[t.name];
          }
        },
      );
    },
    handleByNamedList(i, e, t = -1) {
      return this.handle(
        i,
        (r) => {
          if (!(e.findIndex((s) => s.name === r.name) >= 0)) {
            e.push({ name: r.name, value: r.ref });
            e.sort((s, o) => normalizeExtensionPriority(o.value, t) - normalizeExtensionPriority(s.value, t));
          }
        },
        (r) => {
          let index = e.findIndex((s) => s.name === r.name);
          if (index !== -1) {
            e.splice(index, 1);
          }
        },
      );
    },
    handleByList(i, e, t = -1) {
      return this.handle(
        i,
        (r) => {
          if (!e.includes(r.ref)) {
            e.push(r.ref);
            e.sort((a, s) => normalizeExtensionPriority(s, t) - normalizeExtensionPriority(a, t));
          }
        },
        (r) => {
          let index = e.indexOf(r.ref);
          if (index !== -1) {
            e.splice(index, 1);
          }
        },
      );
    },
    mixin(i, ...e) {
      for (let t of e) Object.defineProperties(i.prototype, Object.getOwnPropertyDescriptors(t));
    },
  };
});
