import Link from "next/link";
// Static entry: forwards to /en/ or /ar/ (by browser language), preserving any configuration query.
const script = `(function(){try{var l=(navigator.language||'en').toLowerCase().indexOf('ar')===0?'ar':'en';location.replace('/'+l+'/'+location.search+location.hash);}catch(e){location.replace('/en/');}})();`;

export default function RootPage() {
  return (
    <>
      <meta httpEquiv="refresh" content="1;url=/en/" />
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <main style={{ padding: 32 }}>
        <p>
          <Link href="/en/">Sahn Atelier — English</Link> · <Link href="/ar/" lang="ar" dir="rtl">أتيليه صحن — العربية</Link>
        </p>
        <p style={{ fontSize: 13 }}>IYC concept demo · عرض مفاهيمي من IYC</p>
      </main>
    </>
  );
}
