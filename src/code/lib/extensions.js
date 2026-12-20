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
  normalizeExtension = __name((extension) => {
    if (typeof extension == "function" || (typeof extension == "object" && extension.extension)) {
      if (!extension.extension) throw new Error("Extension class must have an extension object");
      extension = {
        ...(typeof extension.extension != "object" ? { type: extension.extension } : extension.extension),
        ref: extension,
      };
    }
    if (typeof extension == "object") extension = { ...extension };
    else throw new Error("Invalid extension type");
    if (typeof extension.type == "string") {
      extension.type = [extension.type];
    }
    return extension;
  }, "normalizeExtension");
  normalizeExtensionPriority = __name(
    (extension, defaultPriority) => normalizeExtension(extension).priority ?? defaultPriority,
    "normalizeExtensionPriority",
  );
  extensions = {
    _addHandlers: {},
    _removeHandlers: {},
    _queue: {},
    remove(...extensionList) {
      extensionList.map(normalizeExtension).forEach((extension) => {
        extension.type.forEach((type) => this._removeHandlers[type]?.(extension));
      });
      return this;
    },
    add(...extensionList) {
      extensionList.map(normalizeExtension).forEach((extension) => {
        extension.type.forEach((type) => {
          let addHandlers = this._addHandlers;
          let queue = this._queue;
          if (addHandlers[type]) {
            addHandlers[type]?.(extension);
          } else {
            queue[type] = queue[type] || [];
            queue[type]?.push(extension);
          }
        });
      });
      return this;
    },
    handle(type, addHandler, removeHandler) {
      let addHandlers = this._addHandlers;
      let removeHandlers = this._removeHandlers;
      if (addHandlers[type] || removeHandlers[type]) throw new Error(`Extension type ${type} already has a handler`);
      addHandlers[type] = addHandler;
      removeHandlers[type] = removeHandler;
      let queue = this._queue;
      if (queue[type]) {
        queue[type]?.forEach((extension) => addHandler(extension));
        delete queue[type];
      }
      return this;
    },
    handleByMap(type, map) {
      return this.handle(
        type,
        (extension) => {
          if (extension.name) {
            map[extension.name] = extension.ref;
          }
        },
        (extension) => {
          if (extension.name) {
            delete map[extension.name];
          }
        },
      );
    },
    handleByNamedList(type, list, defaultPriority = -1) {
      return this.handle(
        type,
        (extension) => {
          if (!(list.findIndex((item) => item.name === extension.name) >= 0)) {
            list.push({ name: extension.name, value: extension.ref });
            list.sort(
              (itemA, itemB) =>
                normalizeExtensionPriority(itemB.value, defaultPriority) -
                normalizeExtensionPriority(itemA.value, defaultPriority),
            );
          }
        },
        (extension) => {
          let index = list.findIndex((item) => item.name === extension.name);
          if (index !== -1) {
            list.splice(index, 1);
          }
        },
      );
    },
    handleByList(type, list, defaultPriority = -1) {
      return this.handle(
        type,
        (extension) => {
          if (!list.includes(extension.ref)) {
            list.push(extension.ref);
            list.sort(
              (itemA, itemB) =>
                normalizeExtensionPriority(itemB, defaultPriority) - normalizeExtensionPriority(itemA, defaultPriority),
            );
          }
        },
        (extension) => {
          let index = list.indexOf(extension.ref);
          if (index !== -1) {
            list.splice(index, 1);
          }
        },
      );
    },
    mixin(target, ...mixins) {
      for (let mixin of mixins) Object.defineProperties(target.prototype, Object.getOwnPropertyDescriptors(mixin));
    },
  };
});
