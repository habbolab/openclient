var filterVertexSource = `in vec2 aPosition;
out vec2 vTextureCoord;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

vec4 filterVertexPosition(void)
{
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;

    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;

    return vec4(position, 0.0, 1.0);
}

vec2 filterTextureCoord(void)
{
    return aPosition * (uOutputFrame.zw * uInputSize.zw);
}

void main(void)
{
    gl_Position = filterVertexPosition();
    vTextureCoord = filterTextureCoord();
}
`;
function createBrightnessToAlphaFilter() {
  let fragmentSource = `in vec2 vTextureCoord;
uniform sampler2D uTexture;
out vec4 finalColor;
void main(void) {
  vec4 color = texture(uTexture, vTextureCoord);
  float alpha = max(max(color.r, color.g), color.b);
  finalColor = vec4(alpha > 0.0 ? color.rgb / alpha : vec3(0.0), alpha);
}`;
  let wgslSource = `struct GlobalFilterUniforms {
  uInputSize: vec4<f32>, uInputPixel: vec4<f32>, uInputClamp: vec4<f32>,
  uOutputFrame: vec4<f32>, uGlobalFrame: vec4<f32>, uOutputTexture: vec4<f32>,
};
@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;
@group(0) @binding(1) var uTexture: texture_2d<f32>;
@group(0) @binding(2) var uSampler: sampler;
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
  let color = textureSampleLevel(uTexture, uSampler, uv, 0.0);
  let alpha = max(max(color.r, color.g), color.b);
  return vec4(color.rgb / max(alpha, 0.00001), alpha);
}`;
  return new FilterExport({
    glProgram: GlProgramExport.from({ vertex: filterVertexSource, fragment: fragmentSource }),
    gpuProgram: GpuProgram.from({
      vertex: { source: wgslSource, entryPoint: "mainVertex" },
      fragment: { source: wgslSource, entryPoint: "mainFragment" },
    }),
    blendMode: "add-npm",
    padding: 0,
    resolution: 1,
    antialias: "off",
  });
}
__name(createBrightnessToAlphaFilter, "createBrightnessToAlphaFilter");
