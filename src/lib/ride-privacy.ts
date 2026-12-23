// What each viewer may see of a ride. Exact addresses, coordinates, the licence
// plate and other passengers are only for people who are actually on the ride.

const PROVINCES = new Set(
  [
    "AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "PEI", "QC", "SK", "YT",
    "Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador",
    "Nova Scotia", "Northwest Territories", "Nunavut", "Ontario", "Prince Edward Island",
    "Quebec", "Québec", "Saskatchewan", "Yukon",
  ].map((name) => name.toLowerCase())
);

const STREET =
  /\d|^(rue|avenue|av\.?|boulevard|boul\.?|chemin|ch\.?|place|côte|route|autoroute|montée|rang|allée|promenade)\s|\s(street|st\.?|avenue|ave\.?|road|rd\.?|drive|dr\.?|boulevard|blvd\.?|lane|ln\.?|way|court|crescent|cres\.?|place|highway|hwy\.?|parkway|terrace|trail)$/i;

const HIDDEN_AREA = "Exact location shared once you're accepted";

/** "123 Rue X, Montreal, Quebec" -> "Montreal, Quebec". Never returns a street. */
export function areaLabel(address: string): string {
  const parts = address.split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.at(-1)?.toLowerCase() === "canada") parts.pop();

  const last = parts.at(-1);
  if (!last || STREET.test(last)) return HIDDEN_AREA;
  if (!PROVINCES.has(last.toLowerCase())) return last;

  const city = parts.at(-2);
  return city && !STREET.test(city) ? `${city}, ${last}` : last;
}

/** About 1 km of precision or coarser: enough for the map, not for a front door. */
export function approximate(coordinate: number | null): number | null {
  return coordinate === null ? null : Math.round(coordinate * 100) / 100;
}

interface RideLocation {
  origin: string;
  originLat: number | null;
  originLng: number | null;
  destination: string;
  destinationLat: number | null;
  destinationLng: number | null;
}

export function withApproximateLocation<T extends RideLocation>(ride: T): T {
  return {
    ...ride,
    origin: areaLabel(ride.origin),
    originLat: approximate(ride.originLat),
    originLng: approximate(ride.originLng),
    destination: areaLabel(ride.destination),
    destinationLat: approximate(ride.destinationLat),
    destinationLng: approximate(ride.destinationLng),
  };
}

/** For places that only carry the two addresses, such as a booking. */
export function withAreaNames<T extends { origin: string; destination: string }>(ride: T): T {
  return { ...ride, origin: areaLabel(ride.origin), destination: areaLabel(ride.destination) };
}

/**
 * Which rides a list may hold. Other people's rides are only listed while they're open:
 * upcoming, not left yet, with a free seat. Anything else is only for the people on it.
 */
export function rideListFilter(
  viewerId: string,
  ask: { history: boolean; status: string | null; from: Date | null; to: Date | null },
  now = new Date()
) {
  const to = ask.to ? { lte: ask.to } : {};
  if (!ask.history) {
    const from = ask.from && ask.from > now ? ask.from : now;
    return { status: "upcoming", seatsAvailable: { gt: 0 }, dateTime: { gte: from, ...to } };
  }
  return {
    OR: [{ driverId: viewerId }, { bookings: { some: { passengerId: viewerId } } }],
    ...(ask.status && ask.status !== "all" ? { status: ask.status } : {}),
    ...(ask.from || ask.to ? { dateTime: { ...(ask.from ? { gte: ask.from } : {}), ...to } } : {}),
  };
}

/** A driver can review someone who was on the ride, once it's over (or has at least left). */
export function canRatePassenger(
  booking: { status: string; ride: { status: string; dateTime: Date } },
  now = new Date()
): boolean {
  if (!isConfirmedBooking(booking.status) || booking.ride.status === "cancelled") return false;
  return booking.ride.dateTime <= now;
}

/** Accepted passengers keep access after the ride is completed. */
export function isConfirmedBooking(status: string): boolean {
  return status === "accepted" || status === "completed";
}

interface PrivateRide extends RideLocation {
  driverId: string;
  status: string;
  dateTime: Date;
  vehicle: { licensePlate: string } | null;
  bookings: { passengerId: string; status: string }[];
}

/** The ride as this viewer may see it, or null if it isn't theirs to see. */
export function rideForViewer<T extends PrivateRide>(ride: T, viewerId: string, now = new Date()) {
  if (ride.driverId === viewerId) return ride;

  const ownBookings = ride.bookings.filter((booking) => booking.passengerId === viewerId);
  if (ownBookings.some((booking) => isConfirmedBooking(booking.status))) {
    return { ...ride, bookings: ownBookings };
  }

  const isOpen = ride.status === "upcoming" && ride.dateTime >= now;
  if (!isOpen && ownBookings.length === 0) return null;

  return {
    ...withApproximateLocation(ride),
    vehicle: ride.vehicle && { ...ride.vehicle, licensePlate: null },
    bookings: ownBookings,
  };
}
