function compileBlendModeShader(shaderParts) {
  let { source, functions, main } = shaderParts;
  return source.replace("{FUNCTIONS}", functions).replace("{MAIN}", main);
}
__name(compileBlendModeShader, "compileBlendModeShader");
initExtensions();
