import Link from "next/link";
import type { Metadata } from "next";
import HistoireQuiz from "@/components/HistoireQuiz";
import FriseHistoire from "@/components/FriseHistoire";
import { getCours } from "@/lib/cours";
import { FICHES, THEMES } from "@/lib/histoire";

export const metadata: Metadata = { title: "Histoire · Révisions CM2" };

export default function Page() {
  return (
    <div className="space-y-6">
      <Link href="/" className="text-sky-600">← Accueil</Link>
      <h1 className="text-3xl font-extrabold">🏛️ Histoire : Républiques et Empires</h1>
      <HistoireQuiz />
      <FriseHistoire />
      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold">📘 Les leçons</h2>
        {THEMES.map((t) => (
          <div key={t.id} className="rounded-3xl bg-white p-5 shadow">
            <h3 className="font-bold">{t.emoji} {t.titre}</h3>
            <p className="text-sm text-slate-500">{t.question}</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {FICHES[t.id].map((id) => (
                <li key={id}><Link href={`/cours/${id}`} className="block rounded-2xl bg-sky-50 p-3 hover:bg-sky-100">{getCours(id)?.titre}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
