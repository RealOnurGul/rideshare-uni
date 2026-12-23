import { prisma } from "./prisma";

const CHECK_EVERY_MS = 60_000;
const LOCK_KEY = 7203301;

let lastCheck = 0;

/**
 * Keeps the demo from going stale. Upcoming demo rides that have left, and past
 * ones older than 30 days, move ahead in steps of four weeks (same weekday),
 * together with their made-up bookings, messages, notifications and reviews.
 */
export async function keepDemoFresh() {
  if (Date.now() - lastCheck < CHECK_EVERY_MS) return;
  lastCheck = Date.now();

  try {
    await prisma.$transaction(async (tx) => {
      // Only one server at a time, or a ride could be moved twice.
      const [lock] = await tx.$queryRaw<{ ok: boolean }[]>`
        SELECT pg_try_advisory_xact_lock(${LOCK_KEY}::int) AS ok`;
      if (!lock.ok) return;

      await tx.$executeRaw`
        WITH due AS (
          SELECT id, "dateTime",
            (now() AT TIME ZONE 'utc')
              - CASE status WHEN 'upcoming' THEN interval '0' ELSE interval '30 days' END AS earliest
          FROM "Ride" WHERE id LIKE 'demo-%'
        ),
        moved AS (
          SELECT id,
            ceil(extract(epoch FROM earliest - "dateTime") / extract(epoch FROM interval '28 days'))
              * interval '28 days' AS shift
          FROM due WHERE "dateTime" < earliest
        ),
        bookings AS (
          UPDATE "Booking" b SET
            "createdAt" = b."createdAt" + shift,
            "paidAt" = b."paidAt" + shift,
            "confirmedAt" = b."confirmedAt" + shift,
            "confirmDeadline" = b."confirmDeadline" + shift
          FROM moved WHERE b."rideId" = moved.id AND b.id LIKE 'demo-%'
        ),
        reviews AS (
          UPDATE "Review" r SET "createdAt" = r."createdAt" + shift
          FROM "Booking" b JOIN moved ON moved.id = b."rideId"
          WHERE r."bookingId" = b.id AND r.id LIKE 'demo-%'
        ),
        messages AS (
          UPDATE "Message" m SET "createdAt" = m."createdAt" + shift
          FROM moved WHERE m."rideId" = moved.id AND m.id LIKE 'demo-%'
        ),
        notifications AS (
          UPDATE "Notification" n SET "createdAt" = n."createdAt" + shift
          FROM moved WHERE n."rideId" = moved.id AND n.id LIKE 'demo-%'
        )
        UPDATE "Ride" r SET
          "dateTime" = r."dateTime" + shift,
          "createdAt" = r."createdAt" + shift
        FROM moved WHERE r.id = moved.id`;
    });
  } catch (error) {
    // Slightly old demo dates are better than a broken page.
    console.error("Error refreshing demo rides:", error);
  }
}
