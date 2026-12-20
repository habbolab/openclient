var boxBlurFragmentSource = `in vec2 vTextureCoord;
uniform sampler2D uTexture;
uniform vec4 uInputSize;
uniform vec4 uInputClamp;
uniform vec4 uBlur;
out vec4 finalColor;
void main(void) {
    if (uBlur.z == 0.0) {
        vec4 color = texture(uTexture, vTextureCoord);
        if (color.a > 0.0) color.rgb /= color.a;
        finalColor = color;
        return;
    }
    float radius = (uBlur.z - 1.0) * 0.5;
    float extent = ceil(radius);
    float middle = extent - 1.0;
    vec4 total = vec4(0.0);
    for (int index = 0; index < 255; index++) {
        float offset = float(index) - extent;
        if (offset > extent) break;
        float weight = abs(offset) <= middle ? 1.0 : uBlur.w;
        vec2 uv = vTextureCoord + uBlur.xy * uInputSize.zw * offset;
        total += texture(uTexture, clamp(uv, uInputClamp.xy, uInputClamp.zw)) * weight;
    }
    finalColor = floor(total * (255.0 / uBlur.z) + 0.00001) / 255.0;
}
`;
var boxBlurWgslSource = `struct GlobalFilterUniforms {
  uInputSize: vec4<f32>, uInputPixel: vec4<f32>, uInputClamp: vec4<f32>,
  uOutputFrame: vec4<f32>, uGlobalFrame: vec4<f32>, uOutputTexture: vec4<f32>,
};
struct BlurUniforms { uBlur: vec4<f32>, };
@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;
@group(0) @binding(1) var uTexture: texture_2d<f32>;
@group(0) @binding(2) var uSampler: sampler;
@group(1) @binding(0) var<uniform> blurUniforms: BlurUniforms;
struct VSOutput {
  @builtin(position) position: vec4<f32>, @location(0) uv: vec2<f32>,
};
@vertex fn mainVertex(@location(0) aPosition: vec2<f32>) -> VSOutput {
  var position = aPosition * gfu.uOutputFrame.zw + gfu.uOutputFrame.xy;
  position.x = position.x * (2.0 / gfu.uOutputTexture.x) - 1.0;
  position.y = position.y * (2.0 * gfu.uOutputTexture.z / gfu.uOutputTexture.y) - gfu.uOutputTexture.z;
  return VSOutput(vec4(position, 0.0, 1.0), aPosition * gfu.uOutputFrame.zw * gfu.uInputSize.zw);
}
@fragment fn mainFragment(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let blur = blurUniforms.uBlur;
  if (blur.z == 0.0) {
    var color = textureSampleLevel(uTexture, uSampler, uv, 0.0);
    if (color.a > 0.0) { color = vec4(color.rgb / color.a, color.a); }
    return color;
  }
  let extent = ceil((blur.z - 1.0) * 0.5);
  let middle = extent - 1.0;
  var total = vec4<f32>(0.0);
  for (var index = 0; index < 255; index++) {
    let offset = f32(index) - extent;
    if (offset > extent) { break; }
    let weight = select(blur.w, 1.0, abs(offset) <= middle);
    let sampleUV = clamp(uv + blur.xy * gfu.uInputSize.zw * offset, gfu.uInputClamp.xy, gfu.uInputClamp.zw);
    total += textureSampleLevel(uTexture, uSampler, sampleUV, 0.0) * weight;
  }
  return floor(total * (255.0 / blur.z) + 0.00001) / 255.0;
}
`;
var createBoxBlurFilter = class extends FilterExport {
  static {
    __name(this, "createBoxBlurFilter");
  }
  _uniforms;
  constructor(kernelSize, horizontal) {
    let radius = (kernelSize - 1) / 2;
    let middle = Math.ceil(radius) - 1;
    let edgeWeight = Math.floor((radius - middle) * 255) / 255;
    let uniformGroupExport = new UniformGroupExport({
      uBlur: { value: [horizontal ? 1 : 0, horizontal ? 0 : 1, kernelSize, edgeWeight], type: "vec4<f32>" },
    });
    super({
      glProgram: GlProgramExport.from({
        vertex: filterVertexSource,
        fragment: boxBlurFragmentSource,
        name: "habbo-flash-box-blur",
        preferredFragmentPrecision: "highp",
      }),
      gpuProgram: GpuProgram.from({
        vertex: { source: boxBlurWgslSource, entryPoint: "mainVertex" },
        fragment: { source: boxBlurWgslSource, entryPoint: "mainFragment" },
      }),
      resources: { blurUniforms: uniformGroupExport },
      padding: 0,
      resolution: 1,
      antialias: "off",
    });
    this._uniforms = uniformGroupExport;
  }
  destroy(options = false) {
    if (!this._destroyed) {
      this._uniforms.buffer?.destroy();
      super.destroy(options);
    }
  }
};
