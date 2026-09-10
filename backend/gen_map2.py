import folium

m = folium.Map(location=[28.6996, 77.1002], zoom_start=18)

poly_coords = [[77.097233, 28.698531], [77.0984722, 28.6977936], [77.1007021, 28.700677], [77.0990712, 28.7016474], [77.0973985, 28.6994846], [77.0977902, 28.6992515], [77.097233, 28.698531]]

folium.Polygon([(c[1], c[0]) for c in poly_coords], color='green', weight=5).add_to(m)

# Add clinic
folium.Marker([28.699624, 77.100282], popup="Clinic", icon=folium.Icon(color="red")).add_to(m)

m.save('/app/map2.html')
print("Generated map2.html")
