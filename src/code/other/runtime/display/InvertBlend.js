var InvertBlend = class extends BlendModeFilter {
  static {
    __name(this, "InvertBlend");
  }
  static extension = { name: "invert", type: ExtensionType.BlendMode };
  getCanvasFilterString() {
    return "brightness(0) invert(1)";
  }
  constructor() {
    super({
      gl: {
        functions: "",
        main: `
          finalColor = vec4(mix(back.rgb, 1.0 - back.rgb, front.a), blendedAlpha) * uBlend;
        `,
      },
      gpu: {
        functions: "",
        main: `
          out = vec4<f32>(mix(back.rgb, 1.0 - back.rgb, front.a), blendedAlpha) * blendUniforms.uBlend;
        `,
      },
    });
  }
};
extensions.add(DarkenBlend, DifferenceBlend, SubtractBlend, InvertBlend);
