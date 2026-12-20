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
  static testForObjectToObjectCollision(e, t) {
    if (t === e) return false;
    switch (t.boundingType) {
      case CollisionDetection.BOUNDING_TYPE_CIRCLE:
        switch (e.boundingType) {
          case CollisionDetection.BOUNDING_TYPE_POINT:
            return CollisionDetection.testPointToCircleCollision(e, t);
          case CollisionDetection.BOUNDING_TYPE_CIRCLE:
            return CollisionDetection.testCircleToCircleCollision(e, t);
          case CollisionDetection.BOUNDING_TYPE_TRIPLE_CIRCLE:
            return CollisionDetection.testCircleToTripleCircleCollision(t, e);
          default:
            return false;
        }
      case CollisionDetection.BOUNDING_TYPE_TRIPLE_CIRCLE:
        switch (e.boundingType) {
          case CollisionDetection.BOUNDING_TYPE_POINT:
            return CollisionDetection.testPointToTripleCircleCollision(e, t);
          case CollisionDetection.BOUNDING_TYPE_CIRCLE:
            return CollisionDetection.testCircleToTripleCircleCollision(e, t);
          case CollisionDetection.BOUNDING_TYPE_TRIPLE_CIRCLE:
            return CollisionDetection.testTripleCircleToTripleCircleCollision(e, t);
          default:
            return false;
        }
      case CollisionDetection.BOUNDING_TYPE_BOX:
        return (
          e.boundingType === CollisionDetection.BOUNDING_TYPE_POINT && CollisionDetection.testPointToBoxCollision(e, t)
        );
      default:
        return false;
    }
  }
  static testPointToCircleCollision(e, t) {
    return e.location3D.isInDistance(t.location3D, t.boundingData[0]);
  }
  static testPointToBoxCollision(e, t) {
    let boundingData = t.boundingData;
    return (
      e.location3D.x > t.location3D.x + boundingData[0] &&
      e.location3D.x < t.location3D.x + boundingData[2] &&
      e.location3D.y > t.location3D.y + boundingData[1] &&
      e.location3D.y < t.location3D.y + boundingData[3]
    );
  }
  static testCircleToCircleCollision(e, t) {
    return e.location3D.isInDistance(t.location3D, e.boundingData[0] + t.boundingData[0]);
  }
  static testPointToTripleCircleCollision(e, t) {
    if (
      CollisionDetection.absoluteValue(t.location3D.x - e.location3D.x) > t.boundingData[5] ||
      CollisionDetection.absoluteValue(t.location3D.y - e.location3D.y) > t.boundingData[5]
    )
      return false;
    let s =
      t.location3D.x +
      JavaMathUtil.javaDiv((Direction360.getBaseVectorXComponent(t.direction360.intValue()) * t.boundingData[3]) / 256);
    let o =
      t.location3D.y +
      JavaMathUtil.javaDiv((Direction360.getBaseVectorYComponent(t.direction360.intValue()) * t.boundingData[3]) / 256);
    if (
      Location3D.isInDistanceStatic(s, o, e.location3D.x, e.location3D.y, t.boundingData[0]) ||
      Location3D.isInDistanceStatic(t.location3D.x, t.location3D.y, e.location3D.x, e.location3D.y, t.boundingData[1])
    )
      return true;
    let d =
      t.location3D.x +
      JavaMathUtil.javaDiv((Direction360.getBaseVectorXComponent(t.direction360.intValue()) * t.boundingData[4]) / 256);
    let c =
      t.location3D.y +
      JavaMathUtil.javaDiv((Direction360.getBaseVectorYComponent(t.direction360.intValue()) * t.boundingData[4]) / 256);
    return Location3D.isInDistanceStatic(d, c, e.location3D.x, e.location3D.y, t.boundingData[2]);
  }
  static testCircleToTripleCircleCollision(e, t) {
    if (
      CollisionDetection.absoluteValue(t.location3D.x - e.location3D.x) > e.boundingData[0] + t.boundingData[5] ||
      CollisionDetection.absoluteValue(t.location3D.y - e.location3D.y) > e.boundingData[0] + t.boundingData[5]
    )
      return false;
    let s =
      t.location3D.x +
      JavaMathUtil.javaDiv((Direction360.getBaseVectorXComponent(t.direction360.intValue()) * t.boundingData[3]) / 256);
    let o =
      t.location3D.y +
      JavaMathUtil.javaDiv((Direction360.getBaseVectorYComponent(t.direction360.intValue()) * t.boundingData[3]) / 256);
    if (
      Location3D.isInDistanceStatic(s, o, e.location3D.x, e.location3D.y, t.boundingData[0] + e.boundingData[0]) ||
      Location3D.isInDistanceStatic(
        t.location3D.x,
        t.location3D.y,
        e.location3D.x,
        e.location3D.y,
        t.boundingData[1] + e.boundingData[0],
      )
    )
      return true;
    let d =
      t.location3D.x +
      JavaMathUtil.javaDiv((Direction360.getBaseVectorXComponent(t.direction360.intValue()) * t.boundingData[4]) / 256);
    let c =
      t.location3D.y +
      JavaMathUtil.javaDiv((Direction360.getBaseVectorYComponent(t.direction360.intValue()) * t.boundingData[4]) / 256);
    return Location3D.isInDistanceStatic(d, c, e.location3D.x, e.location3D.y, t.boundingData[2] + e.boundingData[0]);
  }
  static testTripleCircleToTripleCircleCollision(e, t) {
    if (
      CollisionDetection.absoluteValue(t.location3D.x - e.location3D.x) >
        e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_LARGEST_DISTANCE] +
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_LARGEST_DISTANCE] ||
      CollisionDetection.absoluteValue(t.location3D.y - e.location3D.y) >
        e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_LARGEST_DISTANCE] +
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_LARGEST_DISTANCE]
    )
      return false;
    let s =
      e.location3D.x +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorXComponent(e.direction360.intValue()) *
          e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_OFFSET]) /
          256,
      );
    let o =
      e.location3D.y +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorYComponent(e.direction360.intValue()) *
          e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_OFFSET]) /
          256,
      );
    let d =
      t.location3D.x +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorXComponent(t.direction360.intValue()) *
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_OFFSET]) /
          256,
      );
    let c =
      t.location3D.y +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorYComponent(t.direction360.intValue()) *
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_OFFSET]) /
          256,
      );
    if (
      Location3D.isInDistanceStatic(
        s,
        o,
        d,
        c,
        e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS] +
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS],
      ) ||
      Location3D.isInDistanceStatic(
        s,
        o,
        t.location3D.x,
        t.location3D.y,
        e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS] +
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS],
      )
    )
      return true;
    let f =
      t.location3D.x +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorXComponent(t.direction360.intValue()) *
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_OFFSET]) /
          256,
      );
    let l =
      t.location3D.y +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorYComponent(t.direction360.intValue()) *
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_OFFSET]) /
          256,
      );
    if (
      Location3D.isInDistanceStatic(
        s,
        o,
        f,
        l,
        e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS] +
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS],
      ) ||
      Location3D.isInDistanceStatic(
        e.location3D.x,
        e.location3D.y,
        d,
        c,
        e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS] +
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS],
      ) ||
      Location3D.isInDistanceStatic(
        e.location3D.x,
        e.location3D.y,
        t.location3D.x,
        t.location3D.y,
        e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS] +
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS],
      ) ||
      Location3D.isInDistanceStatic(
        e.location3D.x,
        e.location3D.y,
        f,
        l,
        e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS] +
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS],
      )
    )
      return true;
    let b =
      e.location3D.x +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorXComponent(e.direction360.intValue()) *
          e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_OFFSET]) /
          256,
      );
    let _ =
      e.location3D.y +
      JavaMathUtil.javaDiv(
        (Direction360.getBaseVectorYComponent(e.direction360.intValue()) *
          e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_OFFSET]) /
          256,
      );
    return Location3D.isInDistanceStatic(
      b,
      _,
      d,
      c,
      e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS] +
        t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_FIRST_RADIUS],
    ) ||
      Location3D.isInDistanceStatic(
        b,
        _,
        t.location3D.x,
        t.location3D.y,
        e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS] +
          t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_SECOND_RADIUS],
      )
      ? true
      : Location3D.isInDistanceStatic(
          b,
          _,
          f,
          l,
          e.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS] +
            t.boundingData[CollisionDetection.BOUNDING_DATA_TRIPLE_CIRCLE_THIRD_RADIUS],
        );
  }
  static absoluteValue(e) {
    return e < 0 ? -e : e;
  }
};
