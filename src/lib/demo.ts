// Everything made up for the demo has an id starting with "demo-". Real rows get
// a cuid from Prisma, which never does.
export const DEMO_ID_PREFIX = "demo-";

/** The made-up person visitors look around as. Created by prisma/seed.ts. */
export const DEMO_VISITOR_ID = "demo-user-maya";

export const DEMO_READ_ONLY_MESSAGE =
  "You're looking around the demo. Sign in with Google to do this yourself.";

export function isDemoId(id: string | null | undefined): boolean {
  return id?.startsWith(DEMO_ID_PREFIX) ?? false;
}

const isDemo = { startsWith: DEMO_ID_PREFIX };

/** Prisma filter: demo visitors only see made-up rows, everyone else sees all. */
export function rowsVisibleTo(viewerId: string) {
  return isDemoId(viewerId) ? { id: isDemo } : {};
}

// Several real people can join the same demo ride, and demo visitors can open it
// too. None of them should see each other, only the made-up people and themselves.

export function bookingsVisibleTo(viewerId: string) {
  return {
    OR: [{ NOT: { rideId: isDemo } }, { passengerId: isDemo }, { passengerId: viewerId }],
  };
}

export function messagesVisibleTo(viewerId: string) {
  return {
    OR: [
      { NOT: { rideId: isDemo } },
      { senderId: null },
      { senderId: isDemo },
      { senderId: viewerId },
    ],
  };
}
