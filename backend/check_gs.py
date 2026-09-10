import urllib.request
import urllib.parse
import json
import base64

# Base URL for GeoServer REST API
base_url = "http://geoserver:8080/geoserver/rest"

def request(method, url, data=None, content_type="application/json"):
    req = urllib.request.Request(url, method=method)
    auth = base64.b64encode(b"admin:geoserver").decode("ascii")
    req.add_header("Authorization", f"Basic {auth}")
    req.add_header("Accept", "application/json")
    if data:
        req.add_header("Content-Type", content_type)
        if isinstance(data, str):
            req.data = data.encode('utf-8')
        else:
            req.data = json.dumps(data).encode('utf-8')
    
    try:
        response = urllib.request.urlopen(req)
        return response.read().decode('utf-8'), response.status
    except Exception as e:
        return str(e), 500

# Get layers
res, status = request("GET", f"{base_url}/layers/bhoome:parcels")
print("Layer info:", res)

# The layer will tell us its default style
try:
    layer_info = json.loads(res)
    style_name = layer_info['layer']['defaultStyle']['name']
    print("Default style:", style_name)
    
    # Get the style SLD
    sld, status = request("GET", f"{base_url}/styles/{style_name}.sld")
    print("SLD:", sld)
except Exception as e:
    print(e)

