import Link from "next/link";
export default function NotFound() {
  return (
    <main style={{ padding: 32 }}>
      <h1>Not found · غير موجود</h1>
      <p>
        <Link href="/en/">English</Link> · <Link href="/ar/" lang="ar">العربية</Link>
      </p>
    </main>
  );
}
