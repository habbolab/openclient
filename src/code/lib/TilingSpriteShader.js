var tilingSpriteGpuProgram;
var tilingSpriteGlProgram;
var TilingSpriteShader = class extends Shader {
  static {
    __name(this, "TilingSpriteShader");
  }
  constructor() {
    tilingSpriteGpuProgram ??
      (tilingSpriteGpuProgram = compileHighShaderGpuProgram({
        name: "tiling-sprite-shader",
        bits: [localUniformBit, tilingBit, roundPixelsBit],
      }));
    tilingSpriteGlProgram ??
      (tilingSpriteGlProgram = compileHighShaderGlProgram({
        name: "tiling-sprite-shader",
        bits: [localUniformBitGl, tilingBitGl, roundPixelsBitGl],
      }));
    let uniformGroupExport = new UniformGroupExport({
      uMapCoord: { value: new Matrix(), type: "mat3x3<f32>" },
      uClampFrame: { value: new Float32Array([0, 0, 1, 1]), type: "vec4<f32>" },
      uClampOffset: { value: new Float32Array([0, 0]), type: "vec2<f32>" },
      uTextureTransform: { value: new Matrix(), type: "mat3x3<f32>" },
      uSizeAnchor: { value: new Float32Array([100, 100, 0.5, 0.5]), type: "vec4<f32>" },
    });
    super({
      glProgram: tilingSpriteGlProgram,
      gpuProgram: tilingSpriteGpuProgram,
      resources: {
        localUniforms: new UniformGroupExport({
          uTransformMatrix: { value: new Matrix(), type: "mat3x3<f32>" },
          uColor: { value: new Float32Array([1, 1, 1, 1]), type: "vec4<f32>" },
          uRound: { value: 0, type: "f32" },
        }),
        tilingUniforms: uniformGroupExport,
        uTexture: Texture.EMPTY.source,
        uSampler: Texture.EMPTY.source.style,
      },
    });
  }
  updateUniforms(spriteWidth, spriteHeight, tileMatrix, anchorX, anchorY, texture) {
    let tilingUniforms = this.resources.tilingUniforms;
    let width = texture.width;
    let height = texture.height;
    let textureMatrix = texture.textureMatrix;
    let uTextureTransform = tilingUniforms.uniforms.uTextureTransform;
    uTextureTransform.set(
      (tileMatrix.a * width) / spriteWidth,
      (tileMatrix.b * width) / spriteHeight,
      (tileMatrix.c * height) / spriteWidth,
      (tileMatrix.d * height) / spriteHeight,
      tileMatrix.tx / spriteWidth,
      tileMatrix.ty / spriteHeight,
    );
    uTextureTransform.invert();
    tilingUniforms.uniforms.uMapCoord = textureMatrix.mapCoord;
    tilingUniforms.uniforms.uClampFrame = textureMatrix.uClampFrame;
    tilingUniforms.uniforms.uClampOffset = textureMatrix.uClampOffset;
    tilingUniforms.uniforms.uTextureTransform = uTextureTransform;
    tilingUniforms.uniforms.uSizeAnchor[0] = spriteWidth;
    tilingUniforms.uniforms.uSizeAnchor[1] = spriteHeight;
    tilingUniforms.uniforms.uSizeAnchor[2] = anchorX;
    tilingUniforms.uniforms.uSizeAnchor[3] = anchorY;
    if (texture) {
      this.resources.uTexture = texture.source;
      this.resources.uSampler = texture.source.style;
    }
  }
};
