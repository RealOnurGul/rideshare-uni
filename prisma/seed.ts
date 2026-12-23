import { PrismaClient } from "@prisma/client";
import { DEMO_ID_PREFIX, DEMO_VISITOR_ID } from "../src/lib/demo";

// Fills the site with made-up people and rides. Safe to run again at any time: it
// only touches rows whose id starts with "demo-", never anyone who signed in with
// Google. The dates stay current by themselves, see src/lib/demo-refresh.ts.

const prisma = new PrismaClient();

const DAY = 24 * 60 * 60 * 1000;
const MINUTE = 60 * 1000;

const people = [
  { key: "maya", name: "Maya Tremblay", university: "McGill University", bio: "Montreal to Toronto most months. Always up for a coffee stop.", car: ["Honda", "Civic", 2019, "Blue"] },
  { key: "leo", name: "Leo Marchetti", university: "University of Toronto", bio: "Quiet car, good playlists.", car: ["Toyota", "Corolla", 2020, "Silver"] },
  { key: "amara", name: "Amara Okafor", university: "University of Ottawa", bio: "Heading home every other weekend.", car: ["Mazda", "CX-5", 2021, "Red"] },
  { key: "noah", name: "Noah Bergstrom", university: "Queen's University", bio: "Room for skis on the roof.", car: ["Subaru", "Outback", 2018, "Green"] },
  { key: "priya", name: "Priya Raman", university: "University of Waterloo", bio: "Podcasts over radio.", car: ["Hyundai", "Elantra", 2022, "White"] },
  { key: "theo", name: "Theo Lavoie", university: "Université Laval", bio: "Québec City and back, twice a month.", car: ["Toyota", "RAV4", 2019, "Black"] },
  { key: "chloe", name: "Chloe Whitfield", university: "Western University", bio: "Early starts, always on time.", car: ["Honda", "Fit", 2017, "Gray"] },
  { key: "samir", name: "Samir Haddad", university: "Concordia University", bio: "Splitting gas beats the bus.", car: ["Nissan", "Sentra", 2021, "Blue"] },
  { key: "grace", name: "Grace Lin", university: "McMaster University", bio: "Will bring snacks." },
  { key: "omar", name: "Omar Diallo", university: "Concordia University", bio: "Visiting friends in Ottawa a lot this year." },
  { key: "elise", name: "Elise Fontaine", university: "Université de Montréal", bio: "Light packer." },
  { key: "jonah", name: "Jonah Feldman", university: "York University", bio: "Happy to share the driving chat, not the driving." },
];

// Public meeting points, so nobody's address is needed even in made-up data.
const places = {
  montreal: { label: "Berri-UQAM Station, Montreal, QC", lat: 45.5152, lng: -73.5612 },
  toronto: { label: "Union Station, Toronto, ON", lat: 43.6453, lng: -79.3806 },
  ottawa: { label: "Rideau Centre, Ottawa, ON", lat: 45.4255, lng: -75.6919 },
  quebec: { label: "Gare du Palais, Quebec City, QC", lat: 46.8174, lng: -71.2139 },
  kingston: { label: "Kingston Bus Terminal, Kingston, ON", lat: 44.2576, lng: -76.5333 },
  london: { label: "London Station, London, ON", lat: 42.9814, lng: -81.2464 },
  hamilton: { label: "Hamilton GO Centre, Hamilton, ON", lat: 43.2529, lng: -79.8692 },
};
type Place = keyof typeof places;

interface Trip {
  driver: string;
  from: Place;
  to: Place;
  price: number;
  seats: number;
  riders?: string[];
  asking?: string[]; // Requested a seat, not answered yet
  notes?: string;
  pets?: boolean;
  luggage?: "none" | "small" | "medium" | "large";
}

// One roughly every day for four weeks, then they start over.
const upcoming: Trip[] = [
  { driver: "leo", from: "toronto", to: "montreal", price: 45, seats: 4, riders: ["maya", "grace"], notes: "Stopping in Kingston for lunch." },
  { driver: "amara", from: "ottawa", to: "toronto", price: 38, seats: 3, riders: ["omar"] },
  { driver: "theo", from: "quebec", to: "montreal", price: 25, seats: 4, riders: ["elise"], pets: true },
  { driver: "maya", from: "montreal", to: "toronto", price: 45, seats: 4, riders: ["omar", "elise"], asking: ["jonah"], notes: "Leaving on time, I have a dinner to get to." },
  { driver: "chloe", from: "london", to: "toronto", price: 22, seats: 3 },
  { driver: "samir", from: "montreal", to: "ottawa", price: 20, seats: 4, riders: ["elise"], luggage: "small" },
  { driver: "noah", from: "kingston", to: "toronto", price: 28, seats: 3, riders: ["jonah"], pets: true, luggage: "large" },
  { driver: "priya", from: "hamilton", to: "ottawa", price: 42, seats: 3, notes: "Podcast suggestions welcome." },
  { driver: "leo", from: "toronto", to: "kingston", price: 26, seats: 4, riders: ["grace"] },
  { driver: "amara", from: "ottawa", to: "montreal", price: 20, seats: 3 },
  { driver: "theo", from: "montreal", to: "quebec", price: 25, seats: 4, riders: ["maya"], pets: true, notes: "Can drop off near Old Québec." },
  { driver: "chloe", from: "london", to: "hamilton", price: 18, seats: 3, luggage: "small" },
  { driver: "samir", from: "ottawa", to: "montreal", price: 20, seats: 4, riders: ["omar"] },
  { driver: "maya", from: "toronto", to: "montreal", price: 45, seats: 4, riders: ["jonah"], asking: ["grace"] },
  { driver: "noah", from: "kingston", to: "montreal", price: 30, seats: 3, luggage: "large" },
  { driver: "priya", from: "toronto", to: "london", price: 22, seats: 3, riders: ["jonah"] },
  { driver: "leo", from: "toronto", to: "ottawa", price: 38, seats: 4 },
  { driver: "amara", from: "ottawa", to: "kingston", price: 22, seats: 3, riders: ["omar"] },
  { driver: "theo", from: "quebec", to: "ottawa", price: 40, seats: 4, pets: true },
  { driver: "chloe", from: "toronto", to: "london", price: 22, seats: 3, riders: ["grace"] },
  { driver: "samir", from: "montreal", to: "quebec", price: 25, seats: 4 },
  { driver: "maya", from: "montreal", to: "ottawa", price: 20, seats: 4, notes: "Day trip, coming back the same evening." },
  { driver: "noah", from: "toronto", to: "kingston", price: 28, seats: 3, luggage: "large" },
  { driver: "priya", from: "hamilton", to: "montreal", price: 50, seats: 3, riders: ["elise"] },
];

const past: (Trip & { rating: number; review: string; back?: string })[] = [
  { driver: "maya", from: "montreal", to: "toronto", price: 45, seats: 4, riders: ["grace"], rating: 5, review: "Smooth trip and a very good playlist.", back: "Right on time, great company." },
  { driver: "leo", from: "toronto", to: "montreal", price: 45, seats: 4, riders: ["maya"], rating: 5, review: "Easy pickup and a comfortable car.", back: "Would happily drive with Maya again." },
  { driver: "theo", from: "montreal", to: "quebec", price: 25, seats: 4, riders: ["maya"], rating: 4, review: "Friendly driver. We hit some traffic but he kept us posted." },
  { driver: "maya", from: "toronto", to: "montreal", price: 45, seats: 4, riders: ["omar"], rating: 5, review: "Made the drive feel short.", back: "Lovely to chat with." },
  { driver: "amara", from: "ottawa", to: "toronto", price: 38, seats: 3, riders: ["jonah"], rating: 5, review: "Careful driver, clean car." },
  { driver: "samir", from: "montreal", to: "ottawa", price: 20, seats: 4, riders: ["elise"], rating: 4, review: "Good value and on time." },
  { driver: "noah", from: "kingston", to: "toronto", price: 28, seats: 3, riders: ["grace"], rating: 5, review: "My skis made it in one piece." },
  { driver: "chloe", from: "london", to: "toronto", price: 22, seats: 3, riders: ["jonah"], rating: 5, review: "Left exactly when she said she would." },
  { driver: "priya", from: "hamilton", to: "ottawa", price: 42, seats: 3, riders: ["omar"], rating: 4, review: "Great podcast picks." },
];

const chat = [
  (driver: string, rider: string) => [
    [rider, "Hi! Thanks for having me along. Is the main entrance a good place to meet?"],
    [driver, "Hey! Yes, main entrance is perfect. I'll be there ten minutes early."],
    [rider, "Great. I only have a backpack."],
    [driver, "Easy. See you then!"],
  ],
  (driver: string, rider: string) => [
    [rider, "Hello! Are we stopping on the way?"],
    [driver, "One coffee stop about halfway."],
    [rider, "Perfect, coffee's on me."],
  ],
  (driver: string, rider: string) => [
    [driver, "Welcome aboard! Any luggage?"],
    [rider, "One small suitcase, if that fits."],
    [driver, "Plenty of room."],
    [rider, "Amazing, see you soon."],
  ],
];

const userId = (key: string) => `${DEMO_ID_PREFIX}user-${key}`;
const vehicleId = (key: string) => `${DEMO_ID_PREFIX}vehicle-${key}`;
const nameOf = (key: string) => people.find((person) => person.key === key)!.name;
const area = (place: Place) => places[place].label.split(", ").slice(1).join(", ");

async function main() {
  if (!people.some((person) => userId(person.key) === DEMO_VISITOR_ID)) {
    throw new Error(`The demo visitor ${DEMO_VISITOR_ID} is missing`);
  }

  // Departures between 8:00 and 18:00 in Montreal and Toronto (13:00 to 23:00 UTC).
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const departure = (day: number, index: number) =>
    new Date(today.getTime() + day * DAY + (13 + ((index * 3) % 11)) * 60 * MINUTE + (index % 2) * 30 * MINUTE);

  const rides = [
    ...upcoming.map((trip, i) => ({
      ...trip,
      id: `${DEMO_ID_PREFIX}ride-${i + 1}`,
      status: "upcoming",
      dateTime: departure(1 + Math.floor((i * 28) / upcoming.length), i),
      rating: 0,
      review: "",
      back: undefined as string | undefined,
    })),
    ...past.map((trip, i) => ({
      ...trip,
      id: `${DEMO_ID_PREFIX}ride-past-${i + 1}`,
      status: "completed",
      dateTime: departure(-3 - i * 3, i),
    })),
  ];

  // Booked four weeks and a bit before leaving, so that right after a ride moves
  // ahead its bookings and messages are still in the past.
  const bookedAt = (ride: { dateTime: Date }) => new Date(ride.dateTime.getTime() - 28 * DAY - 6 * 60 * MINUTE);

  const seats = rides.flatMap((ride) => [
    ...(ride.riders ?? []).map((rider) => ({ ride, rider, status: ride.status === "completed" ? "completed" : "accepted" })),
    ...(ride.asking ?? []).map((rider) => ({ ride, rider, status: "pending" })),
  ]);
  const bookingId = (ride: { id: string }, rider: string) => `${ride.id.replace("ride", "booking")}-${rider}`;

  await prisma.$transaction([
    prisma.user.deleteMany({ where: { id: { startsWith: DEMO_ID_PREFIX } } }),

    prisma.user.createMany({
      data: people.map((person, i) => ({
        id: userId(person.key),
        name: person.name,
        email: `${person.key}@example.com`,
        image: `/demo/${person.key}.svg`,
        university: person.university,
        bio: person.bio,
        createdAt: new Date(Date.UTC(2025, i % 12, 5 + i)),
      })),
    }),

    prisma.vehicle.createMany({
      data: people.flatMap((person, i) => {
        if (!person.car) return [];
        const [make, model, year, color] = person.car as [string, string, number, string];
        return [{ id: vehicleId(person.key), userId: userId(person.key), make, model, year, color, licensePlate: `DEMO ${String(i + 1).padStart(2, "0")}`, isDefault: true }];
      }),
    }),

    prisma.ride.createMany({
      data: rides.map((ride, i) => ({
        id: ride.id,
        driverId: userId(ride.driver),
        vehicleId: vehicleId(ride.driver),
        origin: places[ride.from].label,
        originLat: places[ride.from].lat,
        originLng: places[ride.from].lng,
        destination: places[ride.to].label,
        destinationLat: places[ride.to].lat,
        destinationLng: places[ride.to].lng,
        dateTime: ride.dateTime,
        pricePerSeat: ride.price,
        seatsTotal: ride.seats,
        seatsAvailable: ride.seats - (ride.riders?.length ?? 0),
        notes: ride.notes,
        status: ride.status,
        luggageSpace: ride.luggage ?? "medium",
        petsAllowed: ride.pets ?? false,
        musicAllowed: i % 5 !== 4,
        createdAt: new Date(bookedAt(ride).getTime() - DAY),
      })),
    }),

    prisma.booking.createMany({
      data: seats.map(({ ride, rider, status }) => ({
        id: bookingId(ride, rider),
        rideId: ride.id,
        passengerId: userId(rider),
        status,
        paymentStatus: status === "completed" ? "released" : "held",
        paymentAmount: ride.price,
        paidAt: bookedAt(ride),
        confirmedAt: status === "completed" ? new Date(ride.dateTime.getTime() + DAY) : null,
        confirmDeadline: new Date(ride.dateTime.getTime() + DAY),
        createdAt: bookedAt(ride),
      })),
    }),

    prisma.message.createMany({
      data: rides.flatMap((ride, i) => {
        const rider = ride.riders?.[0];
        if (!rider) return [];
        const start = bookedAt(ride).getTime();
        const joined = { sender: null as string | null, content: `🎉 ${nameOf(rider)} has joined the ride!` };
        const lines = chat[i % chat.length](ride.driver, rider).map(([sender, content]) => ({ sender, content }));
        return [joined, ...lines].map(({ sender, content }, n) => ({
          id: `${ride.id.replace("ride", "message")}-${n}`,
          rideId: ride.id,
          senderId: sender && userId(sender),
          content,
          isSystem: sender === null,
          createdAt: new Date(start + (1 + n * 7) * MINUTE),
        }));
      }),
    }),

    prisma.notification.createMany({
      data: seats
        .filter(({ status }) => status !== "completed")
        .map(({ ride, rider, status }) => ({
          id: `${bookingId(ride, rider).replace("booking", "notification")}`,
          userId: userId(status === "pending" ? ride.driver : rider),
          type: status === "pending" ? "booking_request" : "booking_accepted",
          title: status === "pending" ? "New Booking Request" : "Booking Accepted! 🎉",
          message:
            status === "pending"
              ? `${nameOf(rider)} wants to join your ride from ${area(ride.from)} to ${area(ride.to)}`
              : `${nameOf(ride.driver)} accepted your request for the ride from ${area(ride.from)} to ${area(ride.to)}`,
          rideId: ride.id,
          bookingId: bookingId(ride, rider),
          read: status !== "pending",
          createdAt: bookedAt(ride),
        })),
    }),

    prisma.review.createMany({
      data: rides
        .filter((ride) => ride.review)
        .flatMap((ride) => {
          const rider = ride.riders![0];
          const shared = { bookingId: bookingId(ride, rider), createdAt: new Date(ride.dateTime.getTime() + DAY) };
          const id = ride.id.replace("ride", "review");
          return [
            { ...shared, id, reviewerId: userId(rider), revieweeId: userId(ride.driver), rating: ride.rating, comment: ride.review },
            ...(ride.back
              ? [{ ...shared, id: `${id}-back`, reviewerId: userId(ride.driver), revieweeId: userId(rider), rating: 5, comment: ride.back }]
              : []),
          ];
        }),
    }),
  ]);

  console.log(`Demo ready: ${people.length} people, ${rides.length} rides, ${seats.length} bookings`);
}

main()
  .catch((error) => {
    console.error("Error creating demo data:", error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
