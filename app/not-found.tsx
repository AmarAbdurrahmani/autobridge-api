import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto grid min-h-[60vh] max-w-xl place-content-center px-6 text-center">
      <h1 className="text-4xl font-extrabold">This page does not exist.</h1>
      <p className="mt-3 text-lg">The address may be wrong, or the page has moved.</p>
      <Link href="/" className="btn-primary mx-auto mt-8 h-12 px-6">Go to the home page</Link>
    </div>
  );
}
