'use client';

import { useState, useCallback } from 'react';

interface GeolocationState {
  loading: boolean;
  error: string | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    loading: false,
    error: null,
  });

  const getPosition = useCallback((): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const err = 'Geolocation is not supported by your browser';
        setState({ loading: false, error: err });
        reject(new Error(err));
        return;
      }

      setState({ loading: true, error: null });

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setState({ loading: false, error: null });
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          let message: string;
          switch (error.code) {
            case error.PERMISSION_DENIED:
              message = 'Location permission denied. Please enter your address instead.';
              break;
            case error.POSITION_UNAVAILABLE:
              message = 'Location unavailable. Please enter your address instead.';
              break;
            case error.TIMEOUT:
              message = 'Location request timed out. Please enter your address instead.';
              break;
            default:
              message = 'Unable to get location. Please enter your address instead.';
          }
          setState({ loading: false, error: message });
          reject(new Error(message));
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      );
    });
  }, []);

  return { ...state, getPosition };
}
