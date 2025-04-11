
import { useEffect, useRef, useState } from "react";
import { useMap } from "@/lib/mapProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Settings } from "lucide-react";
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
  const [searchBox, setSearchBox] = useState<google.maps.places.SearchBox | null>(null);

  useEffect(() => {
    const initMap = async () => {
      const loader = new Loader({
        apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
        version: "weekly",
        libraries: ["places"]
      });

      const google = await loader.load();
      
      if (mapRef.current) {
        const initialLocation = currentLocation || { lat: -37.8136, lng: 144.9631 };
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

        // Initialize SearchBox
        const input = document.getElementById("map-search") as HTMLInputElement;
        const searchBox = new google.maps.places.SearchBox(input);
        setSearchBox(searchBox);

        // Bias SearchBox results towards current map viewport
        newMap.addListener("bounds_changed", () => {
          searchBox.setBounds(newMap.getBounds() as google.maps.LatLngBounds);
        });

        // Listen for search results
        searchBox.addListener("places_changed", () => {
          const places = searchBox.getPlaces();
          if (!places || places.length === 0) return;

          const bounds = new google.maps.LatLngBounds();
          places.forEach(place => {
            if (!place.geometry || !place.geometry.location) return;
            bounds.extend(place.geometry.location);
          });
          newMap.fitBounds(bounds);
        });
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

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    const newMarkers: google.maps.Marker[] = [];

    posts.forEach(post => {
      // In real implementation, use post.latitude and post.longitude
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
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5 text-muted-foreground" />
          </Button>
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
