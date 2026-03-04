"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged, User, signOut } from "firebase/auth";
import { auth, signInWithGoogle } from "@/src/lib/firebase";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLoginAndStart = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  return (
    <main className="relative flex h-screen w-full flex-col items-center justify-center gap-16 py-32 px-16">
      {user && (
        <button
          onClick={() => signOut(auth)}
          className="absolute top-8 right-8 bg-black hover:bg-white  text-white hover:text-black px-4 py-2 rounded-md transition-all shadow-md"
        >
          Logout
        </button>
      )}

      <div className="text-6xl font-bold tracking-tight">VisionFit</div>

      <div className="flex flex-col items-center gap-4">
        {loading ? (
          <button className="btn glass text-black opacity-50 cursor-wait">
            Checking status...
          </button>
        ) : user ? (
          <Link href="/workout">
            <button className="btn glass text-black px-12 py-4 text-xl hover:scale-105 transition-transform">
              Start the Journey
            </button>
          </Link>
        ) : (
          <button
            onClick={handleLoginAndStart}
            className="btn glass text-black px-12 py-4 text-xl hover:!bg-black hover:!text-white transition-all"
          >
            Sign in to Start
          </button>
        )}

        {user && (
          <p className="text-gray-500 animate-pulse">
            Ready to train, {user.displayName?.split(" ")[0]}?
          </p>
        )}
      </div>
    </main>
  );
}
