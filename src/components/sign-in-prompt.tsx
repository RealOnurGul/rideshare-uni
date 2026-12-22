import Link from "next/link";

export function SignInPrompt({ title, message }: { title: string; message: string }) {
  return (
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">{title}</h1>
      <p className="text-gray-600 mb-6">{message}</p>
      <Link
        href="/auth/signin"
        className="inline-block px-6 py-3 bg-[#5140BF] hover:opacity-90 text-white font-semibold rounded-xl transition-colors cursor-pointer"
      >
        Sign in
      </Link>
    </div>
  );
}
