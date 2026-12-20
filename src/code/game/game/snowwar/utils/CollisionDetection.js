var CollisionDetection = class CollisionDetection {
  static {
    __name(this, "CollisionDetection");
  }
  static BOUNDING_TYPE_NONE = 0;
  static BOUNDING_TYPE_POINT = 1;
  static BOUNDING_TYPE_CIRCLE = 2;
  static BOUNDING_TYPE_BOX = 3;
  static BOUNDING_TYPE_TRIPLE_CIRCLE = 4;
  static BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS = 0;
  static BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS = 1;
  static BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS = 2;
  static BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_OFFSET = 3;
  static BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_OFFSET = 4;
  static BOUNDING_DATA_TRIPLE_CIRCLE_LARGEST_DISTANCE = 5;
  static testForObjectToObjectCollision(sourceObject, targetObject) {
    if (targetObject === sourceObject) return false;
    switch (targetObject.boundingType) {
      case CollisionDetection.BOUNDING_TYPE_CIRCLE:
        switch (sourceObject.boundingType) {
          case CollisionDetection.BOUNDING_TYPE_POINT:
            return CollisionDetection.testPointToCircleCollision(sourceObject, targetObject);
          case CollisionDetection.BOUNDING_TYPE_CIRCLE:
            return CollisionDetection.testCircleToCircleCollision(sourceObject, targetObject);
          case CollisionDetection.BOUNDING_TYPE_TRIPLE_CIRCLE:
            return CollisionDetection.testCircleToTripleCircleCollision(targetObject, sourceObject);
          default:
            return false;
        }
      case CollisionDetection.BOUNDING_TYPE_TRIPLE_CIRCLE:
        switch (sourceObject.boundingType) {
          case CollisionDetection.BOUNDING_TYPE_POINT:
            return CollisionDetection.testPointToTripleCircleCollision(sourceObject, targetObject);
          case CollisionDetection.BOUNDING_TYPE_CIRCLE:
            return CollisionDetection.testCircleToTripleCircleCollision(sourceObject, targetObject);
          case CollisionDetection.BOUNDING_TYPE_TRIPLE_CIRCLE:
            return CollisionDetection.testTripleCircleToTripleCircleCollision(sourceObject, targetObject);
          default:
            return false;
        }
      case CollisionDetection.BOUNDING_TYPE_BOX:
        return (
          sourceObject.boundingType === CollisionDetection.BOUNDING_TYPE_POINT &&
          CollisionDetection.testPointToBoxCollision(sourceObject, targetObject)
        );
      default:
        return false;
    }
  }
  static testPointToCircleCollision(pointObject, circleObject) {
    return pointObject.location3D.isInDistance(circleObject.location3D, circleObject.boundingData[0]);
  }
  static testPointToBoxCollision(pointObject, boxObject) {
    let boundingData = boxObject.boundingData;
    return (
      pointObject.location3D.x > boxObject.location3D.x + boundingData[0] &&
      pointObject.location3D.x < boxObject.location3D.x + boundingData[2] &&
      pointObject.location3D.y > boxObject.location3D.y + boundingData[1] &&
      pointObject.location3D.y < boxObject.location3D.y + boundingData[3]
    );
  }
  static testCircleToCircleCollision(firstCircleObject, secondCircleObject) {
    return firstCircleObject.location3D.isInDistance(
      secondCircleObject.location3D,
      firstCircleObject.boundingData[0] + secondCircleObject.boundingData[0],
    );
  }
  static testPointToTripleCircleCollision(pointObject, tripleCircleObject) {
    if (
      CollisionDetection.absoluteValue(tripleCircleObject.location3D.x - pointObject.location3D.x) >
        tripleCircleObject.boundingData[5] ||
      CollisionDetection.absoluteValue(tripleCircleObject.location3D.y - pointObject.location3D.y) >
        tripleCircleObject.boundingData[5]
    )
      return false;
    let firstCircleX =
      tripleCircleObject.location3D.x +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorXComponent(tripleCircleObject.direction360.intValue()) *
          tripleCircleObject.boundingData[3]) /
          256,
      );
    let firstCircleY =
      tripleCircleObject.location3D.y +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorYComponent(tripleCircleObject.direction360.intValue()) *
          tripleCircleObject.boundingData[3]) /
          256,
      );
    if (
      Location3D.isInDistanceStatic(
        firstCircleX,
        firstCircleY,
        pointObject.location3D.x,
        pointObject.location3D.y,
        tripleCircleObject.boundingData[0],
      ) ||
      Location3D.isInDistanceStatic(
        tripleCircleObject.location3D.x,
        tripleCircleObject.location3D.y,
        pointObject.location3D.x,
        pointObject.location3D.y,
        tripleCircleObject.boundingData[1],
      )
    )
      return true;
    let thirdCircleX =
      tripleCircleObject.location3D.x +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorXComponent(tripleCircleObject.direction360.intValue()) *
          tripleCircleObject.boundingData[4]) /
          256,
      );
    let thirdCircleY =
      tripleCircleObject.location3D.y +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorYComponent(tripleCircleObject.direction360.intValue()) *
          tripleCircleObject.boundingData[4]) /
          256,
      );
    return Location3D.isInDistanceStatic(
      thirdCircleX,
      thirdCircleY,
      pointObject.location3D.x,
      pointObject.location3D.y,
      tripleCircleObject.boundingData[2],
    );
  }
  static testCircleToTripleCircleCollision(circleObject, tripleCircleObject) {
    if (
      CollisionDetection.absoluteValue(tripleCircleObject.location3D.x - circleObject.location3D.x) >
        circleObject.boundingData[0] + tripleCircleObject.boundingData[5] ||
      CollisionDetection.absoluteValue(tripleCircleObject.location3D.y - circleObject.location3D.y) >
        circleObject.boundingData[0] + tripleCircleObject.boundingData[5]
    )
      return false;
    let firstCircleX =
      tripleCircleObject.location3D.x +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorXComponent(tripleCircleObject.direction360.intValue()) *
          tripleCircleObject.boundingData[3]) /
          256,
      );
    let firstCircleY =
      tripleCircleObject.location3D.y +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorYComponent(tripleCircleObject.direction360.intValue()) *
          tripleCircleObject.boundingData[3]) /
          256,
      );
    if (
      Location3D.isInDistanceStatic(
        firstCircleX,
        firstCircleY,
        circleObject.location3D.x,
        circleObject.location3D.y,
        tripleCircleObject.boundingData[0] + circleObject.boundingData[0],
      ) ||
      Location3D.isInDistanceStatic(
        tripleCircleObject.location3D.x,
        tripleCircleObject.location3D.y,
        circleObject.location3D.x,
        circleObject.location3D.y,
        tripleCircleObject.boundingData[1] + circleObject.boundingData[0],
      )
    )
      return true;
    let thirdCircleX =
      tripleCircleObject.location3D.x +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorXComponent(tripleCircleObject.direction360.intValue()) *
          tripleCircleObject.boundingData[4]) /
          256,
      );
    let thirdCircleY =
      tripleCircleObject.location3D.y +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorYComponent(tripleCircleObject.direction360.intValue()) *
          tripleCircleObject.boundingData[4]) /
          256,
      );
    return Location3D.isInDistanceStatic(
      thirdCircleX,
      thirdCircleY,
      circleObject.location3D.x,
      circleObject.location3D.y,
      tripleCircleObject.boundingData[2] + circleObject.boundingData[0],
    );
  }
  static testTripleCircleToTripleCircleCollision(sourceObject, targetObject) {
    if (
      CollisionDetection.absoluteValue(targetObject.location3D.x - sourceObject.location3D.x) >
        sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_LARGEST_DISTANCE] +
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_LARGEST_DISTANCE] ||
      CollisionDetection.absoluteValue(targetObject.location3D.y - sourceObject.location3D.y) >
        sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_LARGEST_DISTANCE] +
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_LARGEST_DISTANCE]
    )
      return false;
    let sourceFirstX =
      sourceObject.location3D.x +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorXComponent(sourceObject.direction360.intValue()) *
          sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_OFFSET]) /
          256,
      );
    let sourceFirstY =
      sourceObject.location3D.y +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorYComponent(sourceObject.direction360.intValue()) *
          sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_OFFSET]) /
          256,
      );
    let targetFirstX =
      targetObject.location3D.x +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorXComponent(targetObject.direction360.intValue()) *
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_OFFSET]) /
          256,
      );
    let targetFirstY =
      targetObject.location3D.y +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorYComponent(targetObject.direction360.intValue()) *
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_OFFSET]) /
          256,
      );
    if (
      Location3D.isInDistanceStatic(
        sourceFirstX,
        sourceFirstY,
        targetFirstX,
        targetFirstY,
        sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS] +
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS],
      ) ||
      Location3D.isInDistanceStatic(
        sourceFirstX,
        sourceFirstY,
        targetObject.location3D.x,
        targetObject.location3D.y,
        sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS] +
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS],
      )
    )
      return true;
    let targetThirdX =
      targetObject.location3D.x +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorXComponent(targetObject.direction360.intValue()) *
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_OFFSET]) /
          256,
      );
    let targetThirdY =
      targetObject.location3D.y +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorYComponent(targetObject.direction360.intValue()) *
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_OFFSET]) /
          256,
      );
    if (
      Location3D.isInDistanceStatic(
        sourceFirstX,
        sourceFirstY,
        targetThirdX,
        targetThirdY,
        sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS] +
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS],
      ) ||
      Location3D.isInDistanceStatic(
        sourceObject.location3D.x,
        sourceObject.location3D.y,
        targetFirstX,
        targetFirstY,
        sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS] +
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS],
      ) ||
      Location3D.isInDistanceStatic(
        sourceObject.location3D.x,
        sourceObject.location3D.y,
        targetObject.location3D.x,
        targetObject.location3D.y,
        sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS] +
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS],
      ) ||
      Location3D.isInDistanceStatic(
        sourceObject.location3D.x,
        sourceObject.location3D.y,
        targetThirdX,
        targetThirdY,
        sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS] +
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS],
      )
    )
      return true;
    let sourceThirdX =
      sourceObject.location3D.x +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorXComponent(sourceObject.direction360.intValue()) *
          sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_OFFSET]) /
          256,
      );
    let sourceThirdY =
      sourceObject.location3D.y +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorYComponent(sourceObject.direction360.intValue()) *
          sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_OFFSET]) /
          256,
      );
    return Location3D.isInDistanceStatic(
      sourceThirdX,
      sourceThirdY,
      targetFirstX,
      targetFirstY,
      sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS] +
        targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS],
    ) ||
      Location3D.isInDistanceStatic(
        sourceThirdX,
        sourceThirdY,
        targetObject.location3D.x,
        targetObject.location3D.y,
        sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS] +
          targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS],
      )
      ? true
      : Location3D.isInDistanceStatic(
          sourceThirdX,
          sourceThirdY,
          targetThirdX,
          targetThirdY,
          sourceObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS] +
            targetObject.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS],
        );
  }
  static absoluteValue(value) {
    return value < 0 ? -value : value;
  }
};
