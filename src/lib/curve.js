function endpointTangent(current, next) {
  const tangent = ((2 * current.dx + next.dx) * current.slope - current.dx * next.slope) / (current.dx + next.dx);
  if (Math.sign(tangent) !== Math.sign(current.slope)) return 0;
  if (Math.sign(current.slope) !== Math.sign(next.slope) && Math.abs(tangent) > Math.abs(3 * current.slope)) {
    return 3 * current.slope;
  }
  return tangent;
}

/** Monotone cubic Bezier interpolation through the original NP3 control points. */
export function createToneCurvePath(points) {
  if (!points.length) return '';
  const pathPoint = (point) => `${point.x} ${255 - point.y}`;
  if (points.length < 3) return `M ${pathPoint(points[0])}${points.slice(1).map((point) => ` L ${pathPoint(point)}`).join('')}`;

  const segments = points.slice(0, -1).map((point, index) => {
    const next = points[index + 1];
    const dx = next.x - point.x;
    return { dx, slope: dx ? (next.y - point.y) / dx : 0 };
  });
  const tangents = new Array(points.length).fill(0);
  tangents[0] = endpointTangent(segments[0], segments[1]);
  tangents[points.length - 1] = endpointTangent(segments.at(-1), segments.at(-2));

  for (let index = 1; index < points.length - 1; index += 1) {
    const previous = segments[index - 1];
    const next = segments[index];
    if (!previous.slope || !next.slope || Math.sign(previous.slope) !== Math.sign(next.slope)) continue;
    const weight1 = 2 * next.dx + previous.dx;
    const weight2 = next.dx + 2 * previous.dx;
    tangents[index] = (weight1 + weight2) / (weight1 / previous.slope + weight2 / next.slope);
  }

  return points.slice(0, -1).reduce((path, point, index) => {
    const next = points[index + 1];
    const { dx } = segments[index];
    if (dx <= 0) return `${path} L ${pathPoint(next)}`;
    const handle = dx / 3;
    const control1 = { x: point.x + handle, y: point.y + tangents[index] * handle };
    const control2 = { x: next.x - handle, y: next.y - tangents[index + 1] * handle };
    return `${path} C ${pathPoint(control1)}, ${pathPoint(control2)}, ${pathPoint(next)}`;
  }, `M ${pathPoint(points[0])}`);
}
