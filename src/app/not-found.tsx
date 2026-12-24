import Link from "next/link";
import { HandsHoldingLogo } from "@/components/brand/HandsHoldingLogo";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8f9fb] px-4 text-center">
      <HandsHoldingLogo variant="light" />
      <h1 className="mt-8 font-display text-5xl font-extrabold text-[#0d1117]">404</h1>
      <p className="mt-2 text-base font-semibold text-slate-700">Page not found</p>
      <p className="mt-1 max-w-md text-sm text-slate-500">
        The product or page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-6 flex flex-wrap gap-3 justify-center">
        <Link
          href="/"
          className="rounded-xl bg-[#0d1117] hover:bg-[#d4181f] px-6 py-3 text-sm font-bold text-white transition"
        >
          Back to Home
        </Link>
        <Link
          href="/shop"
          className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-6 py-3 text-sm font-bold text-[#0d1117] transition"
        >
          Browse Shop
        </Link>
      </div>
    </div>
  );
}
