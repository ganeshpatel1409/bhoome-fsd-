import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';
import { Style, Stroke, Fill } from 'ol/style';
import Feature from 'ol/Feature';
import { Geometry } from 'ol/geom';
import api from '../utils/api';

interface MapComponentProps {
  ulpin?: string;
}

const MapComponent: React.FC<MapComponentProps> = ({ ulpin }) => {
  const navigate = useNavigate();
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<Map | null>(null);
  const vectorSourceRef = useRef(new VectorSource());

  useEffect(() => {
    if (!mapRef.current) return;

    const allParcelsSource = new VectorSource();
    const highlightSource = new VectorSource();

    // Background surveyed plot layer
    const allParcelsLayer = new VectorLayer({
      source: allParcelsSource,
      style: new Style({
        stroke: new Stroke({
          color: '#475569', // Crisp dark slate border
          width: 1.5,
        }),
        fill: new Fill({
          color: 'rgba(241, 245, 249, 0.25)', // Subtle light slate tint
        })
      }),
      zIndex: 1,
    });

    // Selected parcel highlight layer (40% Opacity Fill + Crisp Solid Dark Emerald Border)
    const highlightLayer = new VectorLayer({
      source: highlightSource,
      style: new Style({
        stroke: new Stroke({
          color: '#064E3B', // Bold Dark Emerald Green
          width: 3.5,
        }),
        fill: new Fill({
          color: 'rgba(0, 135, 90, 0.40)', // ~40% opacity fill color
        }),
      }),
      zIndex: 2,
    });

    const initialMap = new Map({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new OSM(),
          zIndex: 0,
        }),
        allParcelsLayer,
        highlightLayer,
      ],
      view: new View({
        center: [8637812, 1454652], // Center on Vittal Mallya Road block (Bangalore EPSG:3857)
        zoom: 17.5,
      }),
    });

    // Handle Click on any parcel feature on map
    initialMap.on('singleclick', (evt) => {
      let foundFeature: Feature<Geometry> | null = null;
      initialMap.forEachFeatureAtPixel(evt.pixel, (feature) => {
        foundFeature = feature as Feature<Geometry>;
        return true;
      });

      if (foundFeature) {
        const clickedUlpin = (foundFeature as Feature<Geometry>).get('ulpin') || (foundFeature as Feature<Geometry>).getId();
        if (clickedUlpin) {
          navigate(`/app/parcels/${clickedUlpin}`);
        }
      }
    });

    // Change cursor to pointer when hovering over interactive parcel features
    initialMap.on('pointermove', (evt) => {
      const hit = initialMap.hasFeatureAtPixel(evt.pixel);
      initialMap.getTargetElement().style.cursor = hit ? 'pointer' : '';
    });

    setMap(initialMap);

    // Refresh size after mount
    setTimeout(() => {
      initialMap.updateSize();
    }, 150);

    // Load background cadastral plots
    const fetchAllParcels = async () => {
      try {
        const { data } = await api.get('/parcels/geometry/all');
        const format = new GeoJSON({
          dataProjection: 'EPSG:4326',
          featureProjection: 'EPSG:3857',
        });
        const features = format.readFeatures(data);
        allParcelsSource.addFeatures(features);
      } catch (err) {
        console.error("Failed to load all parcels geometry", err);
      }
    };
    fetchAllParcels();

    vectorSourceRef.current = highlightSource;

    return () => {
      initialMap.setTarget(undefined);
    };
  }, [navigate]);

  useEffect(() => {
    if (!map || !ulpin) return;

    const fetchGeometry = async () => {
      try {
        const { data } = await api.get(`/parcels/${ulpin}/geometry`);
        const format = new GeoJSON({
          dataProjection: 'EPSG:4326',
          featureProjection: 'EPSG:3857',
        });
        const features = format.readFeatures(data);
        
        vectorSourceRef.current.clear();
        vectorSourceRef.current.addFeatures(features);
        
        map.updateSize();

        if (features.length > 0) {
          const extent = vectorSourceRef.current.getExtent();
          if (extent && extent[0] !== Infinity) {
            map.getView().fit(extent, {
              padding: [70, 70, 70, 70],
              maxZoom: 18.5,
              duration: 800
            });
          }
        }
      } catch (error) {
        console.error("Failed to load geometry", error);
      }
    };

    fetchGeometry();
  }, [map, ulpin]);

  return (
    <div className="relative w-full h-[480px] min-h-[420px] rounded-xl overflow-hidden border border-slate-300 shadow-md bg-slate-100">
      <div ref={mapRef} className="w-full h-full" />
      <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur p-2.5 rounded-lg shadow-md text-xs border border-slate-200 z-10 pointer-events-none">
        <div className="flex items-center gap-2 mb-0.5">
          <div className="w-3.5 h-3.5 bg-[#064E3B]/25 border-2 border-[#064E3B] rounded-sm"></div>
          <span className="font-bold text-slate-800">Selected Parcel (Click map plot to switch)</span>
        </div>
        <p className="text-slate-500 font-medium italic text-[11px]">Bounded by Vittal Mallya Road & Siddalingaiah Circle.</p>
      </div>
    </div>
  );
};

export default MapComponent;
