import Link from "next/link";
import type { Metadata } from "next";
import FractionsQuiz from "@/components/FractionsQuiz";
import { getCours } from "@/lib/cours";
import { coursDe, THEMES } from "@/lib/fractions";

export const metadata: Metadata = { title: "Les fractions · Révisions CM2" };

export default function Page() {
  return (
    <div className="space-y-6">
      <Link href="/" className="text-sky-600">← Accueil</Link>
      <h1 className="text-3xl font-extrabold">🍕 Les fractions</h1>
      <FractionsQuiz />
      <section>
        <h2 className="text-2xl font-extrabold">📘 Les leçons</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {THEMES.map((t) => (
            <li key={t.id}><Link href={`/cours/${coursDe(t.id)}`} className="block rounded-2xl bg-white p-4 shadow hover:shadow-lg">{t.emoji} {getCours(coursDe(t.id))?.titre}</Link></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
