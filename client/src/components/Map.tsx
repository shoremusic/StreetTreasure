
import { useEffect, useRef, useState } from "react";
import { useMap } from "@/lib/mapProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin } from "lucide-react";
import { PostWithDetails } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Loader } from "@googlemaps/js-api-loader";

type MapProps = {
  posts: PostWithDetails[];
  isLoading: boolean;
  selectedPostId: number | null;
  onSelectPost: (id: number) => void;
};

export default function Map({ posts, isLoading, selectedPostId, onSelectPost }: MapProps) {
  const { currentLocation, getLocation } = useMap();
  const [searchQuery, setSearchQuery] = useState("");
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);

  useEffect(() => {
    const initMap = async () => {
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        console.error("Google Maps API key is missing");
        return;
      }

      const loader = new Loader({
        apiKey,
        version: "weekly",
        libraries: ["places"]
      });

      try {
        const google = await loader.load();
        
        if (mapRef.current) {
          const initialLocation = currentLocation 
            ? { lat: currentLocation.latitude, lng: currentLocation.longitude }
            : { lat: -37.8136, lng: 144.9631 };

          const newMap = new google.maps.Map(mapRef.current, {
            center: initialLocation,
            zoom: 12,
            styles: [
              {
                featureType: "poi",
                elementType: "labels",
                stylers: [{ visibility: "off" }]
              }
            ]
          });

          setMap(newMap);

          // Initialize Autocomplete
          const input = document.getElementById("map-search") as HTMLInputElement;
          const autocomplete = new google.maps.places.Autocomplete(input, {
            fields: ["geometry", "name"],
          });

          autocomplete.bindTo("bounds", newMap);
          setAutocomplete(autocomplete);

          autocomplete.addListener("place_changed", () => {
            const place = autocomplete.getPlace();
            if (!place.geometry || !place.geometry.location) return;

            if (place.geometry.viewport) {
              newMap.fitBounds(place.geometry.viewport);
            } else {
              newMap.setCenter(place.geometry.location);
              newMap.setZoom(17);
            }
          });
        }
      } catch (error) {
        console.error("Error loading Google Maps:", error);
      }
    };

    initMap();

    return () => {
      markers.forEach(marker => marker.setMap(null));
    };
  }, []);

  // Update markers when posts change
  useEffect(() => {
    if (!map) return;

    markers.forEach(marker => marker.setMap(null));
    const newMarkers: google.maps.Marker[] = [];

    posts.forEach(post => {
      const position = {
        lat: currentLocation?.latitude || -37.8136 + (Math.random() * 0.1 - 0.05),
        lng: currentLocation?.longitude || 144.9631 + (Math.random() * 0.1 - 0.05)
      };

      const marker = new google.maps.Marker({
        position,
        map,
        title: post.title,
        animation: selectedPostId === post.id ? google.maps.Animation.BOUNCE : undefined
      });

      marker.addListener("click", () => onSelectPost(post.id));
      newMarkers.push(marker);
    });

    setMarkers(newMarkers);
  }, [posts, map, selectedPostId]);

  const handleRecenterMap = async () => {
    if (!map) return;
    await getLocation();
    if (currentLocation) {
      map.panTo({ lat: currentLocation.latitude, lng: currentLocation.longitude });
      map.setZoom(14);
    }
  };

  return (
    <div className="map-container relative w-full bg-neutral-200">
      <div ref={mapRef} className="h-full w-full relative" />
      
      {/* Search bar */}
      <div className="absolute top-4 left-0 right-0 mx-4">
        <div className="bg-white rounded-lg shadow-lg flex items-center p-2">
          <Search className="text-muted-foreground ml-2 h-5 w-5" />
          <Input
            id="map-search"
            type="text"
            placeholder="Search for locations"
            className="p-2 w-full border-none shadow-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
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
