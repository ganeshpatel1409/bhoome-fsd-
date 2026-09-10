import json
from shapely.geometry import Polygon

coords = [[77.097233, 28.698531], [77.0984722, 28.6977936], [77.1007021, 28.700677], [77.0990712, 28.7016474], [77.0973985, 28.6994846], [77.0977902, 28.6992515], [77.097233, 28.698531]]

poly = Polygon(coords)
# Shrink the polygon to fit inside the roads
shrunk = poly.buffer(-0.00015) 

# If it results in a MultiPolygon, take the largest
if shrunk.geom_type == 'MultiPolygon':
    shrunk = max(shrunk.geoms, key=lambda a: a.area)

new_coords = list(shrunk.exterior.coords)
# format to list of lists
json_coords = [[c[0], c[1]] for c in new_coords]

filepath = '/data/landstack_synthetic_parcels_100.geojson'

with open(filepath, 'r') as f:
    data = json.load(f)

for feature in data['features']:
    if feature['id'] == 'PARCEL-DEMO-0001':
        feature['geometry']['coordinates'] = [json_coords]
        break

with open(filepath, 'w') as f:
    json.dump(data, f, indent=2)

print("Updated GeoJSON")
