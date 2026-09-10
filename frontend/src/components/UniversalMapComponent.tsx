import React, { useEffect, useRef, useState } from 'react';
import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';
import { Style, Stroke, Fill, Text } from 'ol/style';
import Feature from 'ol/Feature';
import { Geometry } from 'ol/geom';

interface UniversalMapComponentProps {
  parcels: any[];
  selectedUlpin?: string | null;
  onSelectParcel: (parcel: any) => void;
}

const UniversalMapComponent: React.FC<UniversalMapComponentProps> = ({
  parcels,
  selectedUlpin,
  onSelectParcel,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<Map | null>(null);
  const vectorSourceRef = useRef<VectorSource>(new VectorSource());

  useEffect(() => {
    if (!mapRef.current) return;

    const vectorSource = new VectorSource();
    vectorSourceRef.current = vectorSource;

    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: (feature) => {
        const isSelected = feature.get('ulpin') === selectedUlpin;
        return new Style({
          stroke: new Stroke({
            color: isSelected ? '#064E3B' : '#475569',
            width: isSelected ? 3.5 : 1.5,
          }),
          fill: new Fill({
            color: isSelected ? 'rgba(0, 135, 90, 0.40)' : 'rgba(241, 245, 249, 0.25)',
          }),
          text: new Text({
            text: feature.get('ulpin') || '',
            font: '10px monospace',
            fill: new Fill({ color: isSelected ? '#00875A' : '#334155' }),
            stroke: new Stroke({ color: '#ffffff', width: 2 }),
            offsetY: -10,
          })
        });
      },
      zIndex: 1,
    });

    const initialMap = new Map({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new OSM(),
          zIndex: 0,
        }),
        vectorLayer,
      ],
      view: new View({
        center: [8582700, 3338500],
        zoom: 15,
      }),
    });

    mapInstanceRef.current = initialMap;

    // Handle Click on Map Polygons
    initialMap.on('singleclick', (evt) => {
      let foundFeature: Feature<Geometry> | null = null;
      initialMap.forEachFeatureAtPixel(evt.pixel, (feature) => {
        foundFeature = feature as Feature<Geometry>;
        return true;
      });

      if (foundFeature) {
        const clickedUlpin = (foundFeature as Feature<Geometry>).get('ulpin');
        const matchedParcel = parcels.find((p) => p.ulpin === clickedUlpin);
        if (matchedParcel) {
          onSelectParcel(matchedParcel);
        }
      }
    });

    initialMap.on('pointermove', (evt) => {
      const hit = initialMap.hasFeatureAtPixel(evt.pixel);
      initialMap.getTargetElement().style.cursor = hit ? 'pointer' : '';
    });

    return () => {
      initialMap.setTarget(undefined);
    };
  }, []);

  // Update Features whenever `parcels` change
  useEffect(() => {
    if (!vectorSourceRef.current) return;
    vectorSourceRef.current.clear();

    const format = new GeoJSON({
      dataProjection: 'EPSG:4326',
      featureProjection: 'EPSG:3857',
    });

    const features: Feature<Geometry>[] = [];

    parcels.forEach((p) => {
      if (p.geometry) {
        try {
          const { geometry, ...cleanProps } = p;
          const featureList = format.readFeatures({
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                id: p.ulpin,
                properties: { ulpin: p.ulpin, ...cleanProps },
                geometry: p.geometry,
              },
            ],
          });
          if (featureList.length > 0) {
            features.push(featureList[0]);
          }
        } catch (err) {
          console.warn("Could not read geometry for parcel", p.ulpin, err);
        }
      }
    });

    vectorSourceRef.current.addFeatures(features);

    // Zoom to fit all features safely if available
    if (features.length > 0 && mapInstanceRef.current) {
      try {
        const extent = vectorSourceRef.current.getExtent();
        if (extent && Array.isArray(extent) && extent.length === 4 && !extent.some(isNaN) && isFinite(extent[0])) {
          mapInstanceRef.current.getView().fit(extent, {
            padding: [60, 60, 60, 60],
            maxZoom: 18,
            duration: 800,
          });
        }
      } catch (err) {
        console.warn("Extent fit skipped:", err);
      }
    }
  }, [parcels]);

  // Handle zooming / highlighting when selectedUlpin changes
  useEffect(() => {
    if (!selectedUlpin || !vectorSourceRef.current || !mapInstanceRef.current) return;

    const source = vectorSourceRef.current;
    const feature = source.getFeatures().find((f) => f.get('ulpin') === selectedUlpin);

    if (feature) {
      try {
        const extent = feature.getGeometry()?.getExtent();
        if (extent && Array.isArray(extent) && !extent.some(isNaN) && isFinite(extent[0])) {
          mapInstanceRef.current.getView().fit(extent, {
            padding: [80, 80, 80, 80],
            maxZoom: 18,
            duration: 600,
          });
        }
      } catch (err) {
        console.warn("Feature fit skipped:", err);
      }
    }
  }, [selectedUlpin]);

  return (
    <div className="relative w-full h-full min-h-[500px] rounded-xl overflow-hidden border border-slate-300 shadow-md">
      <div ref={mapRef} className="w-full h-full" />
      
      {/* Map Legend Overlay */}
      <div className="absolute bottom-4 left-4 bg-white/95 p-3 rounded-lg shadow border border-slate-200 text-xs text-slate-700 pointer-events-none">
        <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-bhoome-green"></span> Universal GIS Map Layer
        </div>
        <div className="flex items-center gap-2 mt-1">
          <div className="w-3 h-3 border-2 border-slate-800 bg-slate-800/10 rounded-sm"></div>
          <span>Mapped Parcel Boundary (Click to inspect data)</span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <div className="w-3 h-3 border-2 border-bhoome-green bg-bhoome-green/30 rounded-sm"></div>
          <span className="font-semibold text-bhoome-green">Active Selected Parcel</span>
        </div>
      </div>
    </div>
  );
};

export default UniversalMapComponent;
