import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isDemoId } from "@/lib/demo";
import { prisma } from "@/lib/prisma";
import { areaLabel } from "@/lib/ride-privacy";

// DELETE /api/user - Delete the signed-in user's account and everything about them
export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;

    await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          name: true,
          bookings: { select: { id: true, rideId: true, status: true } },
          rides: {
            select: {
              id: true,
              origin: true,
              destination: true,
              status: true,
              bookings: { where: { status: { in: ["pending", "accepted"] } }, select: { passengerId: true } },
            },
          },
        },
      });
      if (!user) return;

      // Other people's notifications and the "X has joined" chat lines carry this
      // person's name but aren't linked to them, so the cascade below misses them.
      const drivenIds = user.rides.map((ride) => ride.id);
      const joinedIds = user.bookings.map((booking) => booking.rideId);
      await tx.notification.deleteMany({
        where: {
          OR: [
            { rideId: { in: drivenIds } },
            { bookingId: { in: user.bookings.map((booking) => booking.id) } },
            ...(user.name
              ? [{ rideId: { in: joinedIds }, type: "new_message", message: { startsWith: `${user.name}: ` } }]
              : []),
          ],
        },
      });
      if (user.name) {
        await tx.message.deleteMany({
          where: { rideId: { in: joinedIds }, isSystem: true, content: { contains: user.name } },
        });
      }

      // Give back seats on rides they had joined. Demo rides never lose seats.
      const heldSeats = user.bookings.filter((b) => b.status === "accepted" && !isDemoId(b.rideId));
      await tx.ride.updateMany({
        where: { id: { in: heldSeats.map((booking) => booking.rideId) } },
        data: { seatsAvailable: { increment: 1 } },
      });

      // Tell passengers their ride is off, without naming the person who left.
      await tx.notification.createMany({
        data: user.rides
          .filter((ride) => ride.status === "upcoming")
          .flatMap((ride) =>
            ride.bookings.map((booking) => ({
              userId: booking.passengerId,
              type: "ride_cancelled",
              title: "Ride Cancelled",
              message: `Your ride from ${areaLabel(ride.origin)} to ${areaLabel(ride.destination)} was cancelled because the driver left StudentRide`,
            }))
          ),
      });

      // Sign-in details, cars, rides, bookings, messages and reviews go with the user.
      await tx.user.delete({ where: { id: userId } });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting account:", error);
    return NextResponse.json({ error: "Failed to delete your account. Please try again." }, { status: 500 });
  }
}
