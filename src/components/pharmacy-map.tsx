import { useEffect, useMemo, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import { Clock, Navigation, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme";
import type { Pharmacy } from "@/lib/mock-data";

type Props = {
  center: { lat: number; lng: number };
  pharmacies: (Pharmacy & { distance: number })[];
  activeId: number | null;
  onSelect: (id: number) => void;
  userPos: { lat: number; lng: number } | null;
};

function pinIcon(active: boolean) {
  return L.divIcon({
    className: "",
    html: `<span style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;border:2px solid var(--card);box-shadow:0 6px 16px rgba(0,0,0,.3);background:${
      active ? "var(--primary)" : "var(--teal)"
    };color:var(--primary-foreground);font-size:13px;font-weight:700">+</span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

const userIcon = L.divIcon({
  className: "",
  html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:var(--info);box-shadow:0 0 0 6px color-mix(in oklab, var(--info) 25%, transparent)"></span>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function Recenter({ center }: { center: { lat: number; lng: number } }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([center.lat, center.lng], map.getZoom() < 12 ? 13 : map.getZoom(), { duration: 0.8 });
  }, [center.lat, center.lng, map]);
  return null;
}

export default function PharmacyMap({ center, pharmacies, activeId, onSelect, userPos }: Props) {
  const { theme } = useTheme();
  const markers = useRef<Record<number, L.Marker | null>>({});

  const tile = useMemo(
    () =>
      theme === "dark"
        ? {
            url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
            attribution: "&copy; OpenStreetMap &copy; CARTO",
          }
        : {
            url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
            attribution: "&copy; OpenStreetMap &copy; CARTO",
          },
    [theme],
  );

  useEffect(() => {
    if (activeId != null) markers.current[activeId]?.openPopup();
  }, [activeId]);

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={13}
      scrollWheelZoom
      className="size-full"
      style={{ background: "var(--muted)" }}
    >
      <TileLayer key={theme} url={tile.url} attribution={tile.attribution} />
      <Recenter center={center} />
      <Circle
        center={[center.lat, center.lng]}
        radius={5000}
        pathOptions={{ color: "var(--primary)", weight: 1, fillOpacity: 0.06 }}
      />
      {userPos && <Marker position={[userPos.lat, userPos.lng]} icon={userIcon} />}
      {pharmacies.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lng]}
          icon={pinIcon(activeId === p.id)}
          ref={(m) => {
            markers.current[p.id] = m;
          }}
          eventHandlers={{ click: () => onSelect(p.id) }}
        >
          <Popup>
            <div className="min-w-[13rem] space-y-1.5 font-sans">
              <p className="text-sm font-bold text-foreground">{p.name}</p>
              <p className="text-xs text-muted-foreground">{p.address}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-semibold tabular-nums text-foreground">
                  {p.distance.toFixed(1)} km
                </span>
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Star className="size-3.5 fill-warning text-warning" /> {p.rating}
                </span>
              </div>
              <p
                className={`flex items-center gap-1 text-xs font-semibold ${p.open ? "text-success" : "text-destructive"}`}
              >
                <Clock className="size-3.5" /> {p.hours}
              </p>
              <Button
                asChild
                size="sm"
                className="mt-1 h-8 w-full rounded-lg bg-brand-gradient text-xs"
              >
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Navigation className="size-3.5" /> Get Directions
                </a>
              </Button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
