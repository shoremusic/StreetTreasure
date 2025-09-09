import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useToast } from "@/hooks/use-toast";

type Coordinates = {
  latitude: number;
  longitude: number;
};

type MapContextType = {
  currentLocation: Coordinates | null;
  isLoadingLocation: boolean;
  getLocation: () => Promise<void>;
  searchLocation: (query: string) => Promise<Coordinates | null>;
};

const defaultCoordinates: Coordinates = {
  latitude: -37.8136,  // Default to Melbourne, Australia
  longitude: 144.9631,
};

const MapContext = createContext<MapContextType>({
  currentLocation: null,
  isLoadingLocation: true,
  getLocation: async () => {},
  searchLocation: async () => null,
});

export const MapProvider = ({ children }: { children: ReactNode }) => {
  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);
  const { toast } = useToast();

  // Get location on component mount
  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = async () => {
    setIsLoadingLocation(true);
    
    try {
      if ("geolocation" in navigator) {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0,
          });
        });
        
        setCurrentLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      } else {
        // Fallback to default coordinates
        setCurrentLocation(defaultCoordinates);
        toast({
          title: "Geolocation not supported",
          description: "Using default location instead.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error getting location:", error);
      setCurrentLocation(defaultCoordinates);
      toast({
        title: "Location access denied",
        description: "Please enable location services to find nearby items.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const searchLocation = async (query: string): Promise<Coordinates | null> => {
    if (!query.trim()) return null;
    
    const apiKey = import.meta.env.VITE_MAPBOX_PUBLIC_API_KEY;
    if (!apiKey) {
      console.error("MapBox API key is missing");
      return null;
    }
    
    try {
      const encodedQuery = encodeURIComponent(query);
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodedQuery}.json?access_token=${apiKey}&limit=1`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.features && data.features.length > 0) {
        const [longitude, latitude] = data.features[0].center;
        return { latitude, longitude };
      }
      
      toast({
        title: "Location not found",
        description: `Could not find location for "${query}".`,
        variant: "destructive",
      });
      
      return null;
    } catch (error) {
      console.error("Error searching location:", error);
      toast({
        title: "Search failed",
        description: "Unable to search for the location. Please try again.",
        variant: "destructive",
      });
      return null;
    }
  };

  return (
    <MapContext.Provider
      value={{
        currentLocation,
        isLoadingLocation,
        getLocation,
        searchLocation,
      }}
    >
      {children}
    </MapContext.Provider>
  );
};

export const useMap = () => useContext(MapContext);
