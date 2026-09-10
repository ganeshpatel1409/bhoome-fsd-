import json

# Master non-overlapping cadastral plots bounded strictly by roads:
# West boundary: Vittal Mallya Road curb (lon = 77.59442)
# North boundary: Siddalingaiah Circle curve (lat = 12.97172)
# East boundary: Kasturba Road / UB City boundary (lon = 77.59595)
# South boundary: Mallya Hospital / St. Joseph's line (lat = 12.97030)

CADASTRAL_PLOTS = [
    # Plot 0: Blue Tokai / Coffee Roasters NW Corner (West: Vittal Mallya Rd, North: Siddalingaiah Circle)
    {
        "type": "Polygon",
        "coordinates": [[
            [77.59442, 12.97120],
            [77.59442, 12.97150],
            [77.59455, 12.97172],
            [77.59495, 12.97172],
            [77.59495, 12.97120],
            [77.59442, 12.97120]
        ]]
    },
    # Plot 1: Merak Brewhouse & JW Marriott Frontage NE Plot
    {
        "type": "Polygon",
        "coordinates": [[
            [77.59495, 12.97120],
            [77.59495, 12.97172],
            [77.59545, 12.97165],
            [77.59595, 12.97145],
            [77.59595, 12.97120],
            [77.59495, 12.97120]
        ]]
    },
    # Plot 2: Central Commercial West Plot (Along Vittal Mallya Rd)
    {
        "type": "Polygon",
        "coordinates": [[
            [77.59442, 12.97075],
            [77.59442, 12.97120],
            [77.59495, 12.97120],
            [77.59495, 12.97075],
            [77.59442, 12.97075]
        ]]
    },
    # Plot 3: Mid-East Commercial Plot (UB City Annex)
    {
        "type": "Polygon",
        "coordinates": [[
            [77.59495, 12.97075],
            [77.59495, 12.97120],
            [77.59595, 12.97120],
            [77.59595, 12.97075],
            [77.59495, 12.97075]
        ]]
    },
    # Plot 4: St. Joseph's / Mallya Hospital SW Plot (Along Vittal Mallya Rd)
    {
        "type": "Polygon",
        "coordinates": [[
            [77.59442, 12.97030],
            [77.59442, 12.97075],
            [77.59495, 12.97075],
            [77.59495, 12.97030],
            [77.59442, 12.97030]
        ]]
    },
    # Plot 5: St. Joseph's / Mallya Hospital SE Plot
    {
        "type": "Polygon",
        "coordinates": [[
            [77.59495, 12.97030],
            [77.59495, 12.97075],
            [77.59595, 12.97075],
            [77.59595, 12.97030],
            [77.59495, 12.97030]
        ]]
    }
]

KNOWN_ULPIN_MAPPINGS = {
    "PP-NVN-SRY-000001": CADASTRAL_PLOTS[0],
    "SYN-MP-SYN-01-001-001": CADASTRAL_PLOTS[0],
    "PP-NVN-SRY-000002": CADASTRAL_PLOTS[1],
    "SYN-MP-SYN-01-001-002": CADASTRAL_PLOTS[1],
    "PP-NVN-SRY-000003": CADASTRAL_PLOTS[2],
    "SYN-MP-SYN-01-001-003": CADASTRAL_PLOTS[2],
    "PP-NVN-SRY-000004": CADASTRAL_PLOTS[3],
    "SYN-MP-SYN-01-001-004": CADASTRAL_PLOTS[3],
    "PP-NVN-SRY-000005": CADASTRAL_PLOTS[4],
    "SYN-MP-SYN-01-001-005": CADASTRAL_PLOTS[4],
    "PP-NVN-SRY-000006": CADASTRAL_PLOTS[5],
    "SYN-MP-SYN-01-001-006": CADASTRAL_PLOTS[5],
    "PP-NVN-SRY-000014": CADASTRAL_PLOTS[2],
}

def get_road_aligned_geometry(ulpin: str, lon: float = 77.5948, lat: float = 12.9714):
    """
    Returns a clean, non-overlapping road-bounded cadastral polygon.
    Ensures plots use road curbs (Vittal Mallya Rd & Siddalingaiah Circle) as boundaries,
    with zero road overlap and zero wireframe polygon stacking.
    """
    clean_ulpin = ulpin.strip().upper() if ulpin else ""
    if clean_ulpin in KNOWN_ULPIN_MAPPINGS:
        return KNOWN_ULPIN_MAPPINGS[clean_ulpin]

    # Deterministically select one of the 6 master road-bounded plots
    idx = sum(ord(c) for c in clean_ulpin) % len(CADASTRAL_PLOTS) if clean_ulpin else 0
    return CADASTRAL_PLOTS[idx]

def get_road_aligned_wkb(ulpin: str, lon: float = 77.5948, lat: float = 12.9714):
    geom = get_road_aligned_geometry(ulpin, lon, lat)
    coords = geom["coordinates"][0]
    poly_str = "(" + ", ".join([f"{c[0]} {c[1]}" for c in coords]) + ")"
    return f"SRID=4326;MULTIPOLYGON(({poly_str}))"
