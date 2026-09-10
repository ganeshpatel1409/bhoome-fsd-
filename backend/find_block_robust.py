import json
from shapely.geometry import shape, Point
from shapely.ops import polygonize, unary_union

with open('/app/roads.geojson', 'r') as f:
    geojson = json.load(f)

lines = []
for feature in geojson['features']:
    geom = shape(feature['geometry'])
    # buffer by a tiny amount to fix topological errors, then extract boundaries
    lines.append(geom.buffer(0.00001))

merged = unary_union(lines)
# the holes in the merged polygon are our blocks!
polygons = list(merged.interiors)

from shapely.geometry import Polygon
blocks = [Polygon(interior) for interior in merged.interiors]

clinic_point = Point(77.1002822, 28.6996241)

target_polygon = None
for poly in blocks:
    if poly.contains(clinic_point):
        target_polygon = poly
        break

if target_polygon:
    # simplify slightly to get the corners
    simplified = target_polygon.simplify(0.0001)
    coords = list(simplified.exterior.coords)
    print("Found block polygon!")
    print(json.dumps(coords, indent=2))
else:
    print("No block found containing the clinic.")
