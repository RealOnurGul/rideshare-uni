import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rowsVisibleTo } from "@/lib/demo";
import { areaLabel } from "@/lib/ride-privacy";

export async function GET() {
 try {
 const session = await getServerSession(authOptions);
 if (!session?.user?.id) {
 return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
 }

 // Get all unique origins and destinations from rides
 const rides = await prisma.ride.findMany({
 where: rowsVisibleTo(session.user.id),
 select: {
 origin: true,
 destination: true,
 },
 });

 // Collect unique areas, never street addresses
 const locationsSet = new Set<string>();
 rides.forEach((ride) => {
 locationsSet.add(areaLabel(ride.origin));
 locationsSet.add(areaLabel(ride.destination));
 });

 const locations = Array.from(locationsSet).sort();

 return NextResponse.json({ locations });
 } catch (error) {
 console.error("Error fetching locations:", error);
 return NextResponse.json(
 { error: "Failed to fetch locations" },
 { status: 500 }
 );
 }
}






