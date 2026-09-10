from fastapi import APIRouter
import os

router = APIRouter(prefix="/gis", tags=["gis"])

@router.get("/config")
async def get_gis_config():
    return {
        "wmsUrl": os.environ.get("GEOSERVER_URL", "http://localhost:8080/geoserver") + "/bhoome/wms",
        "layerName": "bhoome:parcels"
    }
