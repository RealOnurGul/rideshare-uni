"use client";

import { signIn, useSession } from "next-auth/react";

export function DemoBanner() {
  const { data: session } = useSession();

  return (
    <div className="bg-yellow-50 border-b border-yellow-200 py-3 px-4 text-center text-sm text-yellow-800">
      {session?.user?.isDemo ? (
        <>
          <strong>You&apos;re looking around as {session.user.name}</strong>, a made-up student.{" "}
          <button
            onClick={() => signIn("google", { callbackUrl: "/rides" })}
            className="font-semibold underline cursor-pointer"
          >
            Sign in with Google
          </button>{" "}
          to book or post a ride yourself.
        </>
      ) : (
        <>
          <strong>Demo site:</strong> the sample people and rides are made up, nobody is verified and no money
          changes hands. Please don&apos;t arrange real trips here.
        </>
      )}
    </div>
  );
}
