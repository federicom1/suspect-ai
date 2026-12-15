import type { LocationId, LocationInfo } from "@shared/index";

// Definisce i dati (props) che MapBar riceve dal componente padre App.tsx.
interface MapBarProps {
  locations: LocationInfo[];
  currentLocation: LocationId;
  onSelectLocation: (locationId: LocationId) => void;
}

export function MapBar({
  locations,
  currentLocation,
  onSelectLocation,
}: MapBarProps) {
  return (
    <nav aria-label="Mappa di Porto Cenere" className="map-bar">
      {locations.map((loc) => {
        const isActive = loc.id === currentLocation;
        return (
          <button
            key={loc.id} // "key" aiuta React a identificare ogni elemento in una lista
            type="button"
            onClick={() => onSelectLocation(loc.id)}
            style={{
              fontWeight: isActive ? "bold" : "normal",
              border: isActive ? "2px solid #eab308" : "1px solid #475569",
            }}
          >
            {loc.name}
          </button>
        );
      })}
    </nav>
  );
}