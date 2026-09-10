import urllib.request
import urllib.parse
import json
from shapely.geometry import shape, Point
from shapely.ops import polygonize

bbox = "28.698,77.098,28.702,77.102"
query = f'[out:json];(way({bbox}););out geom;'
url = 'https://overpass-api.de/api/interpreter?data=' + urllib.parse.quote(query)

req = urllib.request.Request(url, headers={'User-Agent': 'BhoomeApp'})
response = urllib.request.urlopen(req)
data = json.loads(response.read().decode('utf-8'))

lines = []
for el in data.get('elements', []):
    if el['type'] == 'way':
        coords = [[node['lon'], node['lat']] for node in el['geometry']]
        geom = shape({"type": "LineString", "coordinates": coords})
        lines.append(geom)

polygons = list(polygonize(lines))
clinic_point = Point(77.1002822, 28.6996241)

target_polygon = None
for poly in polygons:
    if poly.contains(clinic_point):
        target_polygon = poly
        break

if target_polygon:
    coords = list(target_polygon.exterior.coords)
    print(json.dumps(coords, indent=2))
else:
    print("No polygon found containing the clinic.")
