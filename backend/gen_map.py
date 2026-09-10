import folium
import json

m = folium.Map(location=[28.6996, 77.1002], zoom_start=18)

with open('/app/roads.geojson', 'r') as f:
    geojson = json.load(f)

for feature in geojson['features']:
    coords = feature['geometry']['coordinates']
    folium.PolyLine([(c[1], c[0]) for c in coords], color='white', weight=5).add_to(m)
    # Add markers at nodes
    for c in coords:
        folium.CircleMarker((c[1], c[0]), radius=2, color='red', tooltip=f"{c[0]:.5f}, {c[1]:.5f}").add_to(m)

# Add clinic
folium.Marker([28.699624, 77.100282], popup="Clinic", icon=folium.Icon(color="red")).add_to(m)

m.save('/app/map.html')
print("Generated map.html")
