import assert from "node:assert/strict";
import { test } from "node:test";
import { areaLabel, rideForViewer } from "./ride-privacy";

const now = new Date("2026-01-01T12:00:00Z");
const ride = {
  id: "ride",
  driverId: "driver",
  origin: "123 Rue Sherbrooke, Montreal, Quebec",
  originLat: 45.50456 as number | null,
  originLng: -73.57712 as number | null,
  destination: "9 King Street, Toronto, Ontario",
  destinationLat: 43.64877 as number | null,
  destinationLng: -79.38171 as number | null,
  status: "upcoming",
  dateTime: new Date("2026-01-02T12:00:00Z"),
  vehicle: { make: "Honda", licensePlate: "ABC 123" },
  bookings: [
    { passengerId: "accepted", status: "accepted" },
    { passengerId: "pending", status: "pending" },
    { passengerId: "declined", status: "declined" },
  ],
};

test("area labels never contain a street", () => {
  assert.equal(areaLabel("123 Rue Sherbrooke, Montreal, Quebec"), "Montreal, Quebec");
  assert.equal(areaLabel("Montreal, QC"), "Montreal, QC");
  assert.equal(areaLabel("Montreal"), "Montreal");
  assert.equal(areaLabel("St. John's, Newfoundland and Labrador"), "St. John's, Newfoundland and Labrador");
  assert.equal(areaLabel("55 Rue Saint-Jean, Quebec"), "Quebec");
  assert.equal(areaLabel("Rue Saint-Jean, Quebec"), "Quebec");
  assert.equal(areaLabel("1 Main St, Ottawa, Ontario, Canada"), "Ottawa, Ontario");
  for (const hidden of ["45.50170, -73.56730", "123 Main Street", "Main Street", ""]) {
    assert.doesNotMatch(areaLabel(hidden), /\d|Main/);
  }
});

test("the driver sees everything", () => {
  assert.deepEqual(rideForViewer(ride, "driver", now), ride);
});

test("an accepted passenger sees the plate and place, but only their own booking", () => {
  const seen = rideForViewer(ride, "accepted", now)!;
  assert.equal(seen.origin, ride.origin);
  assert.equal(seen.vehicle?.licensePlate, "ABC 123");
  assert.deepEqual(seen.bookings, [ride.bookings[0]]);
});

test("pending, declined and unrelated viewers get no plate, exact place or other passengers", () => {
  for (const viewer of ["pending", "declined", "stranger"]) {
    const seen = rideForViewer(ride, viewer, now)!;
    assert.equal(seen.origin, "Montreal, Quebec");
    assert.equal(seen.originLat, 45.5);
    assert.equal(seen.vehicle?.licensePlate, null);
    assert.ok(seen.bookings.every((booking) => booking.passengerId === viewer));
  }
});

test("past, cancelled and completed rides are hidden from people who weren't on them", () => {
  const past = { ...ride, dateTime: new Date("2025-12-31T12:00:00Z") };
  for (const closed of [past, { ...ride, status: "cancelled" }, { ...ride, status: "completed" }]) {
    assert.equal(rideForViewer(closed, "stranger", now), null);
    assert.ok(rideForViewer(closed, "accepted", now));
  }
});
