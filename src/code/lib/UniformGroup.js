var UniformGroup;
var UniformGroupExport;
var initUniformGroup = __esm(() => {
  "use strict";

  initEventEmitter();
  initUid();
  initCreateIdFromString();
  initUniformTypes();
  initGetDefaultUniformValue();
  UniformGroup = class UniformGroup extends EventEmitter {
    static {
      __name(this, "_UniformGroup");
    }
    constructor(uniformStructures, options) {
      super();
      this.uid = uid("uniform");
      this._resourceType = "uniformGroup";
      this._resourceId = uid("resource");
      this.isUniformGroup = true;
      this._dirtyId = 0;
      this.destroyed = false;
      options = { ...UniformGroup.defaultOptions, ...options };
      this.uniformStructures = uniformStructures;
      let uniforms = {};
      for (let name in uniformStructures) {
        let structure = uniformStructures[name];
        structure.name = name;
        structure.size = structure.size ?? 1;
        if (!UNIFORM_TYPES_MAP[structure.type]) {
          let arrayMatch = structure.type.match(/^array<(\w+(?:<\w+>)?),\s*(\d+)>$/);
          if (arrayMatch) {
            let [, baseType, arraySize] = arrayMatch;
            throw new Error(
              `Uniform type ${structure.type} is not supported. Use type: '${baseType}', size: ${arraySize} instead.`,
            );
          }
          throw new Error(
            `Uniform type ${structure.type} is not supported. Supported uniform types are: ${uniformTypes.join(", ")}`,
          );
        }
        structure.value ?? (structure.value = getDefaultUniformValue(structure.type, structure.size));
        uniforms[name] = structure.value;
      }
      this.uniforms = uniforms;
      this._dirtyId = 1;
      this.ubo = options.ubo;
      this.isStatic = options.isStatic;
      this._signature = createIdFromString(
        Object.keys(uniforms)
          .map((uniformName) => `${uniformName}-${uniformStructures[uniformName].type}`)
          .join("-"),
        "uniform-group",
      );
    }
    get buffer() {
      return this._buffer;
    }
    set buffer(buffer) {
      if (this._buffer !== buffer) {
        this._buffer?.off("change", this.onBufferChange, this);
        this._buffer = buffer;
        buffer?.on("change", this.onBufferChange, this);
      }
    }
    get _gcLastUsed() {
      return this._buffer?._gcLastUsed ?? -1;
    }
    set _gcLastUsed(gcLastUsed) {
      if (this._buffer) {
        this._buffer._gcLastUsed = gcLastUsed;
      }
    }
    onBufferChange() {
      this._resourceId = uid("resource");
      this.emit("change", this);
    }
    update() {
      this._dirtyId++;
    }
  };
  UniformGroup.defaultOptions = { ubo: false, isStatic: false };
  UniformGroupExport = UniformGroup;
});
