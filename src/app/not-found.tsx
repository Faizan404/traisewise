import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap" style={{ padding: "96px 24px" }}>
      <h1 style={{ marginBottom: 16 }}>This page does not exist</h1>
      <p className="lede">The lesson may have moved, or the module has not opened yet.</p>
      <Link className="btn btn-primary" href="/">Go to the home page</Link>
    </main>
  );
}
