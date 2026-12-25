var uboParserFunctions = [
  (name, data, offset, uniforms, value) => {
    let matrix = uniforms[name].toArray(true);
    data[offset] = matrix[0];
    data[offset + 1] = matrix[1];
    data[offset + 2] = matrix[2];
    data[offset + 4] = matrix[3];
    data[offset + 5] = matrix[4];
    data[offset + 6] = matrix[5];
    data[offset + 8] = matrix[6];
    data[offset + 9] = matrix[7];
    data[offset + 10] = matrix[8];
  },
  (name, data, offset, uniforms, value) => {
    value = uniforms[name];
    data[offset] = value.x;
    data[offset + 1] = value.y;
    data[offset + 2] = value.width;
    data[offset + 3] = value.height;
  },
  (name, data, offset, uniforms, value) => {
    value = uniforms[name];
    data[offset] = value.x;
    data[offset + 1] = value.y;
  },
  (name, data, offset, uniforms, value) => {
    value = uniforms[name];
    data[offset] = value.red;
    data[offset + 1] = value.green;
    data[offset + 2] = value.blue;
    data[offset + 3] = value.alpha;
  },
  (name, data, offset, uniforms, value) => {
    value = uniforms[name];
    data[offset] = value.red;
    data[offset + 1] = value.green;
    data[offset + 2] = value.blue;
  },
];
var uboSingleFunctionsWGSL = {
  f32: __name((name, data, offset, uniforms, value) => {
    data[offset] = value;
  }, "f32"),
  i32: __name((name, data, offset, uniforms, value) => {
    data[offset] = value;
  }, "i32"),
  "vec2<f32>": __name((name, data, offset, uniforms, value) => {
    data[offset] = value[0];
    data[offset + 1] = value[1];
  }, "vec2<f32>"),
  "vec3<f32>": __name((name, data, offset, uniforms, value) => {
    data[offset] = value[0];
    data[offset + 1] = value[1];
    data[offset + 2] = value[2];
  }, "vec3<f32>"),
  "vec4<f32>": __name((name, data, offset, uniforms, value) => {
    data[offset] = value[0];
    data[offset + 1] = value[1];
    data[offset + 2] = value[2];
    data[offset + 3] = value[3];
  }, "vec4<f32>"),
  "mat2x2<f32>": __name((name, data, offset, uniforms, value) => {
    data[offset] = value[0];
    data[offset + 1] = value[1];
    data[offset + 2] = value[2];
    data[offset + 3] = value[3];
  }, "mat2x2<f32>"),
  "mat3x3<f32>": __name((name, data, offset, uniforms, value) => {
    data[offset] = value[0];
    data[offset + 1] = value[1];
    data[offset + 2] = value[2];
    data[offset + 4] = value[3];
    data[offset + 5] = value[4];
    data[offset + 6] = value[5];
    data[offset + 8] = value[6];
    data[offset + 9] = value[7];
    data[offset + 10] = value[8];
  }, "mat3x3<f32>"),
  "mat4x4<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 16; i++) data[offset + i] = value[i];
  }, "mat4x4<f32>"),
  "mat3x2<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 6; i++) data[offset + ((i / 3) | 0) * 4 + (i % 3)] = value[i];
  }, "mat3x2<f32>"),
  "mat4x2<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 8; i++) data[offset + ((i / 4) | 0) * 4 + (i % 4)] = value[i];
  }, "mat4x2<f32>"),
  "mat2x3<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 6; i++) data[offset + ((i / 2) | 0) * 4 + (i % 2)] = value[i];
  }, "mat2x3<f32>"),
  "mat4x3<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 12; i++) data[offset + ((i / 4) | 0) * 4 + (i % 4)] = value[i];
  }, "mat4x3<f32>"),
  "mat2x4<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 8; i++) data[offset + ((i / 2) | 0) * 4 + (i % 2)] = value[i];
  }, "mat2x4<f32>"),
  "mat3x4<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 12; i++) data[offset + ((i / 3) | 0) * 4 + (i % 3)] = value[i];
  }, "mat3x4<f32>"),
};
var uboSingleFunctionsSTD40 = {
  f32: __name((name, data, offset, uniforms, value) => {
    data[offset] = value;
  }, "f32"),
  i32: __name((name, data, offset, uniforms, value) => {
    data[offset] = value;
  }, "i32"),
  "vec2<f32>": __name((name, data, offset, uniforms, value) => {
    data[offset] = value[0];
    data[offset + 1] = value[1];
  }, "vec2<f32>"),
  "vec3<f32>": __name((name, data, offset, uniforms, value) => {
    data[offset] = value[0];
    data[offset + 1] = value[1];
    data[offset + 2] = value[2];
  }, "vec3<f32>"),
  "vec4<f32>": __name((name, data, offset, uniforms, value) => {
    data[offset] = value[0];
    data[offset + 1] = value[1];
    data[offset + 2] = value[2];
    data[offset + 3] = value[3];
  }, "vec4<f32>"),
  "mat2x2<f32>": __name((name, data, offset, uniforms, value) => {
    data[offset] = value[0];
    data[offset + 1] = value[1];
    data[offset + 4] = value[2];
    data[offset + 5] = value[3];
  }, "mat2x2<f32>"),
  "mat3x3<f32>": __name((name, data, offset, uniforms, value) => {
    data[offset] = value[0];
    data[offset + 1] = value[1];
    data[offset + 2] = value[2];
    data[offset + 4] = value[3];
    data[offset + 5] = value[4];
    data[offset + 6] = value[5];
    data[offset + 8] = value[6];
    data[offset + 9] = value[7];
    data[offset + 10] = value[8];
  }, "mat3x3<f32>"),
  "mat4x4<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 16; i++) data[offset + i] = value[i];
  }, "mat4x4<f32>"),
  "mat3x2<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 6; i++) data[offset + ((i / 3) | 0) * 4 + (i % 3)] = value[i];
  }, "mat3x2<f32>"),
  "mat4x2<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 8; i++) data[offset + ((i / 4) | 0) * 4 + (i % 4)] = value[i];
  }, "mat4x2<f32>"),
  "mat2x3<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 6; i++) data[offset + ((i / 2) | 0) * 4 + (i % 2)] = value[i];
  }, "mat2x3<f32>"),
  "mat4x3<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 12; i++) data[offset + ((i / 4) | 0) * 4 + (i % 4)] = value[i];
  }, "mat4x3<f32>"),
  "mat2x4<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 8; i++) data[offset + ((i / 2) | 0) * 4 + (i % 2)] = value[i];
  }, "mat2x4<f32>"),
  "mat3x4<f32>": __name((unused, data, offset, uniforms, value) => {
    for (let i = 0; i < 12; i++) data[offset + ((i / 3) | 0) * 4 + (i % 3)] = value[i];
  }, "mat3x4<f32>"),
};
function generateUboSyncPolyfillSTD40(uboElements) {
  return generateUboSyncPolyfill(uboElements, uboSingleFunctionsSTD40, (uboElement) => {
    let rowCount = Math.max(wgslToStd40Size[uboElement.data.type] / 16, 1);
    let elementSize = uboElement.data.value.length / uboElement.data.size;
    let padding = (4 - (elementSize % 4)) % 4;
    return (name, data, offset, uniforms, value) => {
      let valueIndex = 0;
      for (let i = 0; i < uboElement.data.size * rowCount; i++) {
        for (let j = 0; j < elementSize; j++) data[offset++] = value[valueIndex++];
        offset += padding;
      }
    };
  });
}
__name(generateUboSyncPolyfillSTD40, "generateUboSyncPolyfillSTD40");
function generateUboSyncPolyfillWGSL(uboElements) {
  return generateUboSyncPolyfill(uboElements, uboSingleFunctionsWGSL, (uboElement) => {
    let { size, align } = wgslAlignSizeData[uboElement.data.type];
    let padding = (Math.max(size, align) - size) / 4;
    return (name, data, offset, uniforms, value) => {
      let valueIndex = 0;
      for (let i = 0; i < uboElement.data.size; i++) {
        for (let j = 0; j < size / 4; j++) data[offset++] = value[valueIndex++];
        offset += padding;
      }
    };
  });
}
__name(generateUboSyncPolyfillWGSL, "generateUboSyncPolyfillWGSL");
function generateUboSyncPolyfill(uboElements, singleFunctions, arrayFunctionFactory) {
  let syncFunctions = {};
  for (let key in uboElements) {
    let uboElement = uboElements[key];
    let data = uboElement.data;
    let matched = false;
    syncFunctions[data.name] = { offset: uboElement.offset / 4, func: null };
    for (let i = 0; i < uniformParsers.length; i++) {
      let parser = uniformParsers[i];
      if (data.type === parser.type && parser.test(data)) {
        syncFunctions[data.name].func = uboParserFunctions[i];
        matched = true;
        break;
      }
    }
    if (!matched) {
      if (data.size === 1) {
        syncFunctions[data.name].func = singleFunctions[data.type];
      } else {
        syncFunctions[data.name].func = arrayFunctionFactory(uboElement);
      }
    }
  }
  return (uniforms, data, dataInt32, offset) => {
    for (let name in syncFunctions)
      syncFunctions[name].func(name, data, offset + syncFunctions[name].offset, uniforms, uniforms[name]);
  };
}
__name(generateUboSyncPolyfill, "generateUboSyncPolyfill");
initUniformParsers();
