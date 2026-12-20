var uniformSingleSetters = {
  f32(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (cachedValue !== value) {
      uniform.value = value;
      gl.uniform1f(uniformData[name].location, value);
    }
  },
  "vec2<f32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (cachedValue[0] !== value[0] || cachedValue[1] !== value[1]) {
      cachedValue[0] = value[0];
      cachedValue[1] = value[1];
      gl.uniform2f(uniformData[name].location, value[0], value[1]);
    }
  },
  "vec3<f32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (cachedValue[0] !== value[0] || cachedValue[1] !== value[1] || cachedValue[2] !== value[2]) {
      cachedValue[0] = value[0];
      cachedValue[1] = value[1];
      cachedValue[2] = value[2];
      gl.uniform3f(uniformData[name].location, value[0], value[1], value[2]);
    }
  },
  "vec4<f32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (
      cachedValue[0] !== value[0] ||
      cachedValue[1] !== value[1] ||
      cachedValue[2] !== value[2] ||
      cachedValue[3] !== value[3]
    ) {
      cachedValue[0] = value[0];
      cachedValue[1] = value[1];
      cachedValue[2] = value[2];
      cachedValue[3] = value[3];
      gl.uniform4f(uniformData[name].location, value[0], value[1], value[2], value[3]);
    }
  },
  i32(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (cachedValue !== value) {
      uniform.value = value;
      gl.uniform1i(uniformData[name].location, value);
    }
  },
  "vec2<i32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (cachedValue[0] !== value[0] || cachedValue[1] !== value[1]) {
      cachedValue[0] = value[0];
      cachedValue[1] = value[1];
      gl.uniform2i(uniformData[name].location, value[0], value[1]);
    }
  },
  "vec3<i32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (cachedValue[0] !== value[0] || cachedValue[1] !== value[1] || cachedValue[2] !== value[2]) {
      cachedValue[0] = value[0];
      cachedValue[1] = value[1];
      cachedValue[2] = value[2];
      gl.uniform3i(uniformData[name].location, value[0], value[1], value[2]);
    }
  },
  "vec4<i32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (
      cachedValue[0] !== value[0] ||
      cachedValue[1] !== value[1] ||
      cachedValue[2] !== value[2] ||
      cachedValue[3] !== value[3]
    ) {
      cachedValue[0] = value[0];
      cachedValue[1] = value[1];
      cachedValue[2] = value[2];
      cachedValue[3] = value[3];
      gl.uniform4i(uniformData[name].location, value[0], value[1], value[2], value[3]);
    }
  },
  u32(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (cachedValue !== value) {
      uniform.value = value;
      gl.uniform1ui(uniformData[name].location, value);
    }
  },
  "vec2<u32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (cachedValue[0] !== value[0] || cachedValue[1] !== value[1]) {
      cachedValue[0] = value[0];
      cachedValue[1] = value[1];
      gl.uniform2ui(uniformData[name].location, value[0], value[1]);
    }
  },
  "vec3<u32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (cachedValue[0] !== value[0] || cachedValue[1] !== value[1] || cachedValue[2] !== value[2]) {
      cachedValue[0] = value[0];
      cachedValue[1] = value[1];
      cachedValue[2] = value[2];
      gl.uniform3ui(uniformData[name].location, value[0], value[1], value[2]);
    }
  },
  "vec4<u32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (
      cachedValue[0] !== value[0] ||
      cachedValue[1] !== value[1] ||
      cachedValue[2] !== value[2] ||
      cachedValue[3] !== value[3]
    ) {
      cachedValue[0] = value[0];
      cachedValue[1] = value[1];
      cachedValue[2] = value[2];
      cachedValue[3] = value[3];
      gl.uniform4ui(uniformData[name].location, value[0], value[1], value[2], value[3]);
    }
  },
  bool(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (cachedValue !== value) {
      uniform.value = value;
      gl.uniform1i(uniformData[name].location, value);
    }
  },
  "vec2<bool>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (cachedValue[0] !== value[0] || cachedValue[1] !== value[1]) {
      cachedValue[0] = value[0];
      cachedValue[1] = value[1];
      gl.uniform2i(uniformData[name].location, value[0], value[1]);
    }
  },
  "vec3<bool>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (cachedValue[0] !== value[0] || cachedValue[1] !== value[1] || cachedValue[2] !== value[2]) {
      cachedValue[0] = value[0];
      cachedValue[1] = value[1];
      cachedValue[2] = value[2];
      gl.uniform3i(uniformData[name].location, value[0], value[1], value[2]);
    }
  },
  "vec4<bool>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    if (
      cachedValue[0] !== value[0] ||
      cachedValue[1] !== value[1] ||
      cachedValue[2] !== value[2] ||
      cachedValue[3] !== value[3]
    ) {
      cachedValue[0] = value[0];
      cachedValue[1] = value[1];
      cachedValue[2] = value[2];
      cachedValue[3] = value[3];
      gl.uniform4i(uniformData[name].location, value[0], value[1], value[2], value[3]);
    }
  },
  "mat2x2<f32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniformMatrix2fv(uniformData[name].location, false, value);
  },
  "mat3x3<f32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniformMatrix3fv(uniformData[name].location, false, value);
  },
  "mat4x4<f32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniformMatrix4fv(uniformData[name].location, false, value);
  },
};
var uniformArraySetters = {
  f32(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform1fv(uniformData[name].location, value);
  },
  "vec2<f32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform2fv(uniformData[name].location, value);
  },
  "vec3<f32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform3fv(uniformData[name].location, value);
  },
  "vec4<f32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform4fv(uniformData[name].location, value);
  },
  "mat2x2<f32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniformMatrix2fv(uniformData[name].location, false, value);
  },
  "mat3x3<f32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniformMatrix3fv(uniformData[name].location, false, value);
  },
  "mat4x4<f32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniformMatrix4fv(uniformData[name].location, false, value);
  },
  i32(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform1iv(uniformData[name].location, value);
  },
  "vec2<i32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform2iv(uniformData[name].location, value);
  },
  "vec3<i32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform3iv(uniformData[name].location, value);
  },
  "vec4<i32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform4iv(uniformData[name].location, value);
  },
  u32(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform1iv(uniformData[name].location, value);
  },
  "vec2<u32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform2iv(uniformData[name].location, value);
  },
  "vec3<u32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform3iv(uniformData[name].location, value);
  },
  "vec4<u32>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform4iv(uniformData[name].location, value);
  },
  bool(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform1iv(uniformData[name].location, value);
  },
  "vec2<bool>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform2iv(uniformData[name].location, value);
  },
  "vec3<bool>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform3iv(uniformData[name].location, value);
  },
  "vec4<bool>"(name, uniform, cachedValue, value, uniformData, uniforms, gl) {
    gl.uniform4iv(uniformData[name].location, value);
  },
};
var uniformParserSetters = [
  (name, uniform, cachedValue, value, uniformData, uniforms, gl) => {
    gl.uniformMatrix3fv(uniformData[name].location, false, uniforms[name].toArray(true));
  },
  (name, uniform, cachedValue, value, uniformData, uniforms, gl) => {
    cachedValue = uniformData[name].value;
    value = uniforms[name];
    if (
      cachedValue[0] !== value.x ||
      cachedValue[1] !== value.y ||
      cachedValue[2] !== value.width ||
      cachedValue[3] !== value.height
    ) {
      cachedValue[0] = value.x;
      cachedValue[1] = value.y;
      cachedValue[2] = value.width;
      cachedValue[3] = value.height;
      gl.uniform4f(uniformData[name].location, value.x, value.y, value.width, value.height);
    }
  },
  (name, uniform, cachedValue, value, uniformData, uniforms, gl) => {
    cachedValue = uniformData[name].value;
    value = uniforms[name];
    if (cachedValue[0] !== value.x || cachedValue[1] !== value.y) {
      cachedValue[0] = value.x;
      cachedValue[1] = value.y;
      gl.uniform2f(uniformData[name].location, value.x, value.y);
    }
  },
  (name, uniform, cachedValue, value, uniformData, uniforms, gl) => {
    cachedValue = uniformData[name].value;
    value = uniforms[name];
    if (
      cachedValue[0] !== value.red ||
      cachedValue[1] !== value.green ||
      cachedValue[2] !== value.blue ||
      cachedValue[3] !== value.alpha
    ) {
      cachedValue[0] = value.red;
      cachedValue[1] = value.green;
      cachedValue[2] = value.blue;
      cachedValue[3] = value.alpha;
      gl.uniform4f(uniformData[name].location, value.red, value.green, value.blue, value.alpha);
    }
  },
  (name, uniform, cachedValue, value, uniformData, uniforms, gl) => {
    cachedValue = uniformData[name].value;
    value = uniforms[name];
    if (cachedValue[0] !== value.red || cachedValue[1] !== value.green || cachedValue[2] !== value.blue) {
      cachedValue[0] = value.red;
      cachedValue[1] = value.green;
      cachedValue[2] = value.blue;
      gl.uniform3f(uniformData[name].location, value.red, value.green, value.blue);
    }
  },
];
function generateUniformsSyncPolyfill(uniformGroup, uniformData) {
  let syncFunctions = {};
  for (let name in uniformGroup.uniformStructures) {
    if (!uniformData[name]) continue;
    let uniformStructure = uniformGroup.uniformStructures[name];
    let found = false;
    for (let i = 0; i < uniformParsers.length; i++) {
      let parser = uniformParsers[i];
      if (uniformStructure.type === parser.type && parser.test(uniformStructure)) {
        syncFunctions[name] = uniformParserSetters[i];
        found = true;
        break;
      }
    }
    if (!found) {
      let setters = uniformStructure.size === 1 ? uniformSingleSetters : uniformArraySetters;
      syncFunctions[name] = setters[uniformStructure.type];
    }
  }
  return (uniformData, uniforms, renderer) => {
    let gl = renderer.gl;
    for (let name in syncFunctions) {
      let uniformValue = uniforms[name];
      let uniform = uniformData[name];
      let value = uniformData[name].value;
      syncFunctions[name](name, uniform, value, uniformValue, uniformData, uniforms, gl);
    }
  };
}
__name(generateUniformsSyncPolyfill, "generateUniformsSyncPolyfill");
function selfInstall() {
  Object.assign(AbstractRendererExport.prototype, { _unsafeEvalCheck() {} });
  Object.assign(UboSystem.prototype, { _systemCheck() {} });
  Object.assign(GlUniformGroupSystem.prototype, { _generateUniformsSync: generateUniformsSyncPolyfill });
  Object.assign(GlUboSystem.prototype, { _generateUboSync: generateUboSyncPolyfillSTD40 });
  Object.assign(GpuUboSystem.prototype, { _generateUboSync: generateUboSyncPolyfillWGSL });
  Object.assign(GlShaderSystem.prototype, { _generateShaderSync: generateShaderSyncPolyfill });
  Object.assign(ParticleBuffer.prototype, { generateParticleUpdate: generateParticleUpdatePolyfill });
}
__name(selfInstall, "selfInstall");
selfInstall();
initExtensions();
