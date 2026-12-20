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
    constructor(uniformStructures, t) {
      super();
      this.uid = uid("uniform");
      this._resourceType = "uniformGroup";
      this._resourceId = uid("resource");
      this.isUniformGroup = true;
      this._dirtyId = 0;
      this.destroyed = false;
      t = { ...UniformGroup.defaultOptions, ...t };
      this.uniformStructures = uniformStructures;
      let r = {};
      for (let a in uniformStructures) {
        let s = uniformStructures[a];
        s.name = a;
        s.size = s.size ?? 1;
        if (!UNIFORM_TYPES_MAP[s.type]) {
          let o = s.type.match(/^array<(\w+(?:<\w+>)?),\s*(\d+)>$/);
          if (o) {
            let [, d, c] = o;
            throw new Error(`Uniform type ${s.type} is not supported. Use type: '${d}', size: ${c} instead.`);
          }
          throw new Error(
            `Uniform type ${s.type} is not supported. Supported uniform types are: ${uniformTypes.join(", ")}`,
          );
        }
        s.value ?? (s.value = getDefaultUniformValue(s.type, s.size));
        r[a] = s.value;
      }
      this.uniforms = r;
      this._dirtyId = 1;
      this.ubo = t.ubo;
      this.isStatic = t.isStatic;
      this._signature = createIdFromString(
        Object.keys(r)
          .map((a) => `${a}-${uniformStructures[a].type}`)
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
    set _gcLastUsed(e) {
      if (this._buffer) {
        this._buffer._gcLastUsed = e;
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
