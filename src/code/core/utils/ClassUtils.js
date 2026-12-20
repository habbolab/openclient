var ClassUtils = class {
  static {
    __name(this, "ClassUtils");
  }
  static asType(value, type) {
    return value instanceof type ? value : null;
  }
  static getParserAs(message, parserType) {
    if (message == null || typeof message != "object") return null;
    let getParser = message.getParser;
    return typeof getParser != "function" ? null : this.asType(getParser.call(message), parserType);
  }
  static implementsInterface(classType, interfaceType) {
    let classPrototype = typeof classType == "function" ? classType.prototype : void 0;
    let interfaceName = typeof interfaceType == "function" ? interfaceType.name : "";
    if (!classPrototype || !interfaceName) return false;
    switch (interfaceName) {
      case "IMessageComposer":
        return typeof classPrototype.getMessageArray == "function";
      case "IMessageEvent":
        return typeof classPrototype.dispose == "function" && "parserClass" in classPrototype;
      case "IMessageParser":
        return typeof classPrototype.flush == "function" && typeof classPrototype.parse == "function";
      case "IPreEncryptionMessage":
        return true;
      default:
        return true;
    }
  }
  static getSimpleQualifiedClassName(target) {
    if (typeof target == "function") return target.name;
    if (target != null && typeof target == "object") {
      let constructorFunction = target.constructor;
      if (constructorFunction?.name) return constructorFunction.name;
    }
    return typeof target;
  }
};
