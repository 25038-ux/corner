import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import * as maplibregl from 'maplibre-gl';
import { Map, Marker, setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { Coffee, Utensils, Gamepad2, Trees, Trophy, Landmark, MapPin, LocateFixed, Plus, Minus, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Hangout, HangoutCategory } from '../data/types';
import { tokens as t } from '../design/tokens';
import { mapStyles } from './map-styles';
import 'maplibre-gl/dist/maplibre-gl.css';

setWorkerUrl(workerUrl);
if (typeof document !== 'undefined' && !document.getElementById('hangout-map-styles')) {
  const style = document.createElement('style');
  style.id = 'hangout-map-styles';
  style.textContent = mapStyles;
  document.head.append(style);
}

export interface HangoutMapProps {
  hangouts: Hangout[];
  selectedId: string | null;
  picking: boolean;
  pickedSpot: { latitude: number; longitude: number } | null;
  onSelect: (id: string) => void;
  onPick: (spot: { latitude: number; longitude: number }) => void;
  showPublic: boolean;
  showHot: boolean;
}

const categoryIcons: Record<HangoutCategory, typeof Coffee> = {
  coffee: Coffee, food: Utensils, games: Gamepad2, outdoors: Trees,
  sports: Trophy, culture: Landmark, other: MapPin,
};
const center: [number, number] = [-9.142, 38.722];
const styleUrl = 'https://tiles.openfreemap.org/styles/liberty';

function MapPinButton({ hangout, selected, hot, onSelect }: { hangout: Hangout; selected: boolean; hot: boolean; onSelect: () => void }) {
  const { t: tr } = useTranslation();
  const Icon = categoryIcons[hangout.category] ?? MapPin;
  const checkins = tr('map.checkinsShort', { count: hangout.visitCount });
  return <button type="button" className={`hangout-map__pin${selected ? ' is-selected' : ''}${hot ? ' is-hot' : ''}`} aria-label={`${hangout.title}${hot ? `, ${checkins}` : ''}`} aria-pressed={selected} onClick={event => { event.stopPropagation(); onSelect(); }}>
    <Icon aria-hidden="true" />{hot && <span className="hangout-map__count">{checkins}</span>}
  </button>;
}

export default function HangoutMap({ hangouts, selectedId, picking, pickedSpot, onSelect, onPick, showPublic, showHot }: HangoutMapProps) {
  const { t: tr } = useTranslation();
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const markersRef = useRef<Array<{ marker: Marker; root: Root }>>([]);
  const [error, setError] = useState(false);
  const [ready, setReady] = useState(false);
  const clearMarkers = useCallback(() => {
    const markers = markersRef.current;
    markersRef.current = [];
    // Marker roots are separate React roots. Defer unmounting so it never runs
    // synchronously inside the parent tree's render or cleanup.
    markers.forEach(({ marker, root }) => { marker.remove(); queueMicrotask(() => root.unmount()); });
  }, []);
  const prefersReducedMotion = useMemo(() => typeof window !== 'undefined' && window.matchMedia(t.motion.reducedMotionQuery).matches, []);

  useEffect(() => {
    if (!hostRef.current || mapRef.current) return;
    let map: Map;
    try {
      map = new maplibregl.Map({ container: hostRef.current, style: styleUrl, center, zoom: 13, attributionControl: false });
      map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: '© OpenFreeMap · © OpenMapTiles · © OpenStreetMap contributors' }));
      mapRef.current = map;
      map.on('load', () => {
        setReady(true); setError(false);
        // Recolor the Liberty basemap with the approved project palette.
        for (const layer of map.getStyle().layers) {
          if (!('paint' in layer)) continue;
          const id = layer.id.toLowerCase();
          const paint = (layer.paint ?? {}) as Record<string, unknown>;
          const set = (key: 'fill-color' | 'line-color', value: string) => { if (key in paint) map.setPaintProperty(layer.id, key, value); };
          if (id.includes('water')) set('fill-color', t.colors.mapWater);
          else if (id.includes('park') || id.includes('wood') || id.includes('grass')) set('fill-color', t.colors.mapPark);
          else if (id.includes('building')) set('fill-color', t.colors.surfaceSubtle);
          else if (id.includes('road') || id.includes('street') || id.includes('path')) set('line-color', t.colors.border);
          else if (id.includes('land')) set('fill-color', t.colors.canvas);
        }
      });
      map.on('error', () => { if (!map.isStyleLoaded()) setError(true); });
    } catch { setError(true); }
    return () => { clearMarkers(); mapRef.current?.remove(); mapRef.current = null; };
    // Initialize the map once; click behavior is refreshed below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const handleClick = (event: maplibregl.MapMouseEvent) => { if (picking) onPick({ latitude: event.lngLat.lat, longitude: event.lngLat.lng }); };
    map.on('click', handleClick);
    return () => { map.off('click', handleClick); };
  }, [picking, onPick]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    clearMarkers();
    hangouts.filter(h => h.visibility !== 'public' || showPublic).forEach(hangout => {
      const node = document.createElement('div');
      const root = createRoot(node);
      root.render(<MapPinButton hangout={hangout} selected={hangout.id === selectedId} hot={showHot && hangout.visitCount > 0} onSelect={() => onSelect(hangout.id)} />);
      markersRef.current.push({ marker: new Marker({ element: node, anchor: 'bottom' }).setLngLat([hangout.longitude, hangout.latitude]).addTo(map), root });
    });
    if (pickedSpot) {
      const node = document.createElement('div'); node.className = 'hangout-map__picked'; node.setAttribute('aria-label', tr('map.picked'));
      const root = createRoot(node); root.render(<MapPin aria-hidden="true" />);
      markersRef.current.push({ marker: new Marker({ element: node, anchor: 'bottom' }).setLngLat([pickedSpot.longitude, pickedSpot.latitude]).addTo(map), root });
    }
  }, [hangouts, selectedId, showPublic, showHot, pickedSpot, onSelect, ready, tr]);

  const move = useCallback((centerPoint: [number, number], zoom?: number) => mapRef.current?.flyTo({ center: centerPoint, ...(zoom ? { zoom } : {}), duration: prefersReducedMotion ? 0 : Number(t.motion.duration.uiDefault) }), [prefersReducedMotion]);
  const [locationMessage, setLocationMessage] = useState('');
  const locate = () => { if (!navigator.geolocation) { setLocationMessage(tr('map.locationUnavailable')); return; } navigator.geolocation.getCurrentPosition(position => { move([position.coords.longitude, position.coords.latitude]); setLocationMessage(''); }, () => setLocationMessage(tr('map.locationDenied')), { enableHighAccuracy: false, timeout: 8000 }); };
  const retry = () => { setError(false); mapRef.current?.setStyle(styleUrl); };

  return <section className={`hangout-map${picking ? ' is-picking' : ''}`} aria-label="Hangout map">
    <div className="hangout-map__canvas" ref={hostRef} />
    <div className="hangout-map__controls" aria-label="Map controls">
      <button type="button" aria-label={tr('map.zoomIn')} onClick={() => mapRef.current?.zoomIn({ duration: prefersReducedMotion ? t.motion.duration.reduced : t.motion.duration.uiDefault })}><Plus /></button>
      <button type="button" aria-label={tr('map.zoomOut')} onClick={() => mapRef.current?.zoomOut({ duration: prefersReducedMotion ? t.motion.duration.reduced : t.motion.duration.uiDefault })}><Minus /></button>
      <button type="button" aria-label={tr('map.recenter')} onClick={() => move(center, 13)}><RotateCcw /></button>
      <button type="button" aria-label={tr('map.locate')} onClick={locate}><LocateFixed /></button>
    </div>
    {picking && <p className="hangout-map__hint" role="status">{tr('map.pickHint')}</p>}
    {locationMessage && <p className="hangout-map__hint" role="status">{locationMessage}</p>}
    {error && <div className="hangout-map__error" role="alert"><p>{tr('map.error')}</p><button type="button" onClick={retry}>{tr('map.retry')}</button></div>}
  </section>;
}
