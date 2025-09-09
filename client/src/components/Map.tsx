
import { useEffect, useRef, useState } from "react";
import { useMap } from "@/lib/mapProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin } from "lucide-react";
import { PostWithDetails } from "@shared/schema";
import { cn } from "@/lib/utils";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

type MapProps = {
  posts: PostWithDetails[];
  isLoading: boolean;
  selectedPostId: number | null;
  onSelectPost: (id: number) => void;
};

export default function Map({ posts, isLoading, selectedPostId, onSelectPost }: MapProps) {
  const { currentLocation, getLocation, searchLocation } = useMap();
  const [searchQuery, setSearchQuery] = useState("");
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<mapboxgl.Map | null>(null);
  const [markers, setMarkers] = useState<mapboxgl.Marker[]>([]);

  useEffect(() => {
    const initMap = async () => {
      const apiKey = import.meta.env.VITE_MAPBOX_PUBLIC_API_KEY;
      if (!apiKey) {
        console.error("MapBox API key is missing");
        return;
      }

      mapboxgl.accessToken = apiKey;

      try {
        if (mapRef.current) {
          const initialLocation: [number, number] = currentLocation 
            ? [currentLocation.longitude, currentLocation.latitude]
            : [144.9631, -37.8136]; // Melbourne coordinates (lng, lat)

          const newMap = new mapboxgl.Map({
            container: mapRef.current,
            style: 'mapbox://styles/mapbox/streets-v12',
            center: initialLocation,
            zoom: 12
          });

          // Add navigation controls
          newMap.addControl(new mapboxgl.NavigationControl(), 'top-right');
          
          setMap(newMap);
        }
      } catch (error) {
        console.error("Error loading MapBox:", error);
      }
    };

    initMap();

    return () => {
      markers.forEach(marker => marker.remove());
      if (map) {
        map.remove();
      }
    };
  }, []);

  // Update markers when posts change
  useEffect(() => {
    if (!map) return;

    markers.forEach(marker => marker.remove());
    const newMarkers: mapboxgl.Marker[] = [];

    posts.forEach(post => {
      const position: [number, number] = [
        currentLocation?.longitude || 144.9631 + (Math.random() * 0.1 - 0.05),
        currentLocation?.latitude || -37.8136 + (Math.random() * 0.1 - 0.05)
      ];

      // Create marker element
      const markerElement = document.createElement('div');
      markerElement.className = `marker ${selectedPostId === post.id ? 'selected' : ''}`;
      markerElement.style.width = '20px';
      markerElement.style.height = '20px';
      markerElement.style.borderRadius = '50%';
      markerElement.style.backgroundColor = selectedPostId === post.id ? '#ef4444' : '#3b82f6';
      markerElement.style.border = '2px solid white';
      markerElement.style.cursor = 'pointer';
      markerElement.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)';
      
      const marker = new mapboxgl.Marker(markerElement)
        .setLngLat(position)
        .addTo(map);

      // Add click event
      markerElement.addEventListener('click', () => onSelectPost(post.id));
      
      // Add popup with post title
      const popup = new mapboxgl.Popup({ offset: 25 })
        .setHTML(`<div style="padding: 8px; font-weight: 500;">${post.description || 'Hard rubbish find'}</div>`);
      
      marker.setPopup(popup);
      newMarkers.push(marker);
    });

    setMarkers(newMarkers);
  }, [posts, map, selectedPostId, currentLocation, onSelectPost]);

  const handleRecenterMap = async () => {
    if (!map) return;
    await getLocation();
    if (currentLocation) {
      map.flyTo({ 
        center: [currentLocation.longitude, currentLocation.latitude], 
        zoom: 14,
        duration: 1000
      });
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !map) return;
    
    const coordinates = await searchLocation(searchQuery);
    if (coordinates) {
      map.flyTo({ 
        center: [coordinates.longitude, coordinates.latitude], 
        zoom: 15,
        duration: 1000
      });
    }
  };

  return (
    <div className="map-container relative w-full bg-neutral-200">
      <div ref={mapRef} className="h-full w-full relative" />
      
      {/* Search bar */}
      <div className="absolute top-4 left-0 right-0 mx-4">
        <form onSubmit={handleSearch} className="bg-white rounded-lg shadow-lg flex items-center p-2">
          <Search className="text-muted-foreground ml-2 h-5 w-5" />
          <Input
            id="map-search"
            type="text"
            placeholder="Search for locations"
            className="p-2 w-full border-none shadow-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Button type="submit" variant="ghost" size="sm" className="ml-2">
            <Search className="h-4 w-4" />
          </Button>
        </form>
      </div>
      
      {/* Current location button */}
      <Button 
        variant="secondary" 
        size="icon" 
        className="absolute bottom-40 right-4 rounded-full shadow-md"
        onClick={handleRecenterMap}
      >
        <MapPin className="h-5 w-5" />
      </Button>
    </div>
  );
}
