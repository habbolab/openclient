var particleUpdateFunctions = {
  aVertex: __name((particles, float32Buffer, uint32Buffer, offset, stride) => {
    let right = 0;
    let left = 0;
    let bottom = 0;
    let top = 0;
    for (let i = 0; i < particles.length; ++i) {
      let particle = particles[i];
      let texture = particle.texture;
      let scaleX = particle.scaleX;
      let scaleY = particle.scaleY;
      let anchorX = particle.anchorX;
      let anchorY = particle.anchorY;
      let trim = texture.trim;
      let orig = texture.orig;
      if (trim) {
        left = trim.x - anchorX * orig.width;
        right = left + trim.width;
        top = trim.y - anchorY * orig.height;
        bottom = top + trim.height;
      } else {
        right = orig.width * (1 - anchorX);
        left = orig.width * -anchorX;
        bottom = orig.height * (1 - anchorY);
        top = orig.height * -anchorY;
      }
      float32Buffer[offset] = left * scaleX;
      float32Buffer[offset + 1] = top * scaleY;
      float32Buffer[offset + stride] = right * scaleX;
      float32Buffer[offset + stride + 1] = top * scaleY;
      float32Buffer[offset + stride * 2] = right * scaleX;
      float32Buffer[offset + stride * 2 + 1] = bottom * scaleY;
      float32Buffer[offset + stride * 3] = left * scaleX;
      float32Buffer[offset + stride * 3 + 1] = bottom * scaleY;
      offset += stride * 4;
    }
  }, "aVertex"),
  aPosition: __name((particles, float32Buffer, uint32Buffer, offset, stride) => {
    for (let i = 0; i < particles.length; ++i) {
      let particle = particles[i];
      let x = particle.x;
      let y = particle.y;
      float32Buffer[offset] = x;
      float32Buffer[offset + 1] = y;
      float32Buffer[offset + stride] = x;
      float32Buffer[offset + stride + 1] = y;
      float32Buffer[offset + stride * 2] = x;
      float32Buffer[offset + stride * 2 + 1] = y;
      float32Buffer[offset + stride * 3] = x;
      float32Buffer[offset + stride * 3 + 1] = y;
      offset += stride * 4;
    }
  }, "aPosition"),
  aRotation: __name((particles, float32Buffer, uint32Buffer, offset, stride) => {
    for (let i = 0; i < particles.length; ++i) {
      let rotation = particles[i].rotation;
      float32Buffer[offset] = rotation;
      float32Buffer[offset + stride] = rotation;
      float32Buffer[offset + stride * 2] = rotation;
      float32Buffer[offset + stride * 3] = rotation;
      offset += stride * 4;
    }
  }, "aRotation"),
  aUV: __name((particles, float32Buffer, uint32Buffer, offset, stride) => {
    for (let i = 0; i < particles.length; ++i) {
      let uvs = particles[i].texture.uvs;
      float32Buffer[offset] = uvs.x0;
      float32Buffer[offset + 1] = uvs.y0;
      float32Buffer[offset + stride] = uvs.x1;
      float32Buffer[offset + stride + 1] = uvs.y1;
      float32Buffer[offset + stride * 2] = uvs.x2;
      float32Buffer[offset + stride * 2 + 1] = uvs.y2;
      float32Buffer[offset + stride * 3] = uvs.x3;
      float32Buffer[offset + stride * 3 + 1] = uvs.y3;
      offset += stride * 4;
    }
  }, "aUV"),
  aColor: __name((particles, float32Buffer, uint32Buffer, offset, stride) => {
    for (let i = 0; i < particles.length; ++i) {
      let color = particles[i].color;
      uint32Buffer[offset] = color;
      uint32Buffer[offset + stride] = color;
      uint32Buffer[offset + stride * 2] = color;
      uint32Buffer[offset + stride * 3] = color;
      offset += stride * 4;
    }
  }, "aColor"),
};
function generateParticleUpdatePolyfill(attributes) {
  let attributeList = Object.values(attributes);
  let dynamicAttributes = attributeList.filter((attribute) => attribute.dynamic);
  let staticAttributes = attributeList.filter((attribute) => !attribute.dynamic);
  return {
    dynamicUpdate: generatePolyfillUpdateFunction(dynamicAttributes),
    staticUpdate: generatePolyfillUpdateFunction(staticAttributes),
  };
}
__name(generateParticleUpdatePolyfill, "generateParticleUpdatePolyfill");
function generatePolyfillUpdateFunction(attributes) {
  let totalStride = 0;
  let updaters = [];
  for (let i = 0; i < attributes.length; i++) {
    let attribute = attributes[i];
    let stride = getAttributeInfoFromFormat(attribute.format).stride / 4;
    totalStride += stride;
    updaters.push({
      stride,
      updateFunction: attribute.updateFunction || particleUpdateFunctions[attribute.attributeName],
    });
  }
  return (particles, float32Buffer, uint32Buffer) => {
    let offset = 0;
    for (let i = 0; i < updaters.length; i++) {
      let updater = updaters[i];
      updater.updateFunction(particles, float32Buffer, uint32Buffer, offset, totalStride);
      offset += updater.stride;
    }
  };
}
__name(generatePolyfillUpdateFunction, "generateUpdateFunction");
initBufferResource();
initUniformGroup();
initTextureSource();
initTextureStyle();
initTextureView();
function generateShaderSyncPolyfill() {
  return syncShader_;
}
__name(generateShaderSyncPolyfill, "generateShaderSyncPolyfill");
function syncShader_(renderer, program, state) {
  let programData = renderer.shader._getProgramData(program.glProgram);
  for (let groupIndex in program.groups) {
    let group = program.groups[groupIndex];
    let resources = group.resources;
    let layout = group.layout;
    if (layout)
      for (let layoutKey in layout)
        syncShader(renderer, program, programData, state, resources[layout[layoutKey]], layoutKey);
    else {
      let bindKey = program._uniformBindMap[groupIndex];
      for (let resourceKey in resources)
        syncShader(renderer, program, programData, state, resources[resourceKey], bindKey?.[resourceKey]);
    }
  }
}
__name(syncShader_, "syncShader");
function syncShader(renderer, program, programData, state, resource, uniformName) {
  if (!resource) return;
  let shader = renderer.shader;
  if (resource instanceof UniformGroupExport && !resource.ubo) shader.updateUniformGroup(resource);
  else if (resource instanceof UniformGroupExport || resource instanceof BufferResource) {
    if (program.glProgram._uniformBlockData[uniformName]) {
      shader.bindUniformBlock(resource, uniformName);
    }
  } else if (resource instanceof TextureSourceRef || resource instanceof TextureView) {
    renderer.texture.bind(resource, state.textureCount);
    let uniform = programData.uniformData[uniformName];
    if (uniform) {
      if (uniform.value !== state.textureCount) {
        renderer.gl.uniform1i(uniform.location, state.textureCount);
      }
      state.textureCount++;
    }
  } else resource instanceof PixiTextureStyle;
}
__name(syncShader, "syncResource");
initCreateUboElementsSTD40();
initCreateUboElementsWGSL();
initUniformParsers();
