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
  updateUniforms(e, t, r, a, s, o) {
    let tilingUniforms = this.resources.tilingUniforms;
    let width = o.width;
    let height = o.height;
    let textureMatrix = o.textureMatrix;
    let uTextureTransform = tilingUniforms.uniforms.uTextureTransform;
    uTextureTransform.set(
      (r.a * width) / e,
      (r.b * width) / t,
      (r.c * height) / e,
      (r.d * height) / t,
      r.tx / e,
      r.ty / t,
    );
    uTextureTransform.invert();
    tilingUniforms.uniforms.uMapCoord = textureMatrix.mapCoord;
    tilingUniforms.uniforms.uClampFrame = textureMatrix.uClampFrame;
    tilingUniforms.uniforms.uClampOffset = textureMatrix.uClampOffset;
    tilingUniforms.uniforms.uTextureTransform = uTextureTransform;
    tilingUniforms.uniforms.uSizeAnchor[0] = e;
    tilingUniforms.uniforms.uSizeAnchor[1] = t;
    tilingUniforms.uniforms.uSizeAnchor[2] = a;
    tilingUniforms.uniforms.uSizeAnchor[3] = s;
    if (o) {
      this.resources.uTexture = o.source;
      this.resources.uSampler = o.source.style;
    }
  }
};
