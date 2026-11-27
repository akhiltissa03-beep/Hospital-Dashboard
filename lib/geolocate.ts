export interface Position {
  lat: number;
  lng: number;
  accuracyM: number;
}

/** Gets the browser's current position, or rejects with a message a person can act on. */
export function getPosition(): Promise<Position> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      return reject(new Error("This browser does not support location. Enter latitude and longitude manually."));
    }
    // Browsers only allow location on https:// or http://localhost
    if (!window.isSecureContext) {
      return reject(
        new Error(
          `Location is blocked on ${window.location.origin} because it is not secure. Open the site over https (or as localhost on this computer) instead, or enter latitude and longitude manually.`,
        ),
      );
    }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracyM: p.coords.accuracy }),
      (err) => {
        const msg =
          err.code === err.PERMISSION_DENIED
            ? "Location permission is blocked. Click the lock icon next to the address bar, set Location to Allow, then try again."
            : err.code === err.POSITION_UNAVAILABLE
              ? "Your device could not work out its location. Turn on location services (Windows: Settings > Privacy > Location), or enter latitude and longitude manually."
              : "Getting your location took too long. Try again, or enter latitude and longitude manually.";
        reject(new Error(msg));
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 },
    );
  });
}
