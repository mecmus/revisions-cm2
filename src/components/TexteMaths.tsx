/** Affiche les « 3/4 » d'un texte comme à l'école : numérateur au-dessus du trait. */
export default function TexteMaths({ children }: { children: string }) {
  return <>{children.split(/(\d+\/\d+)/).map((p, i) => {
    const m = p.match(/^(\d+)\/(\d+)$/);
    return m ? (
      <span key={i} role="math" aria-label={`${m[1]} sur ${m[2]}`} className="mx-1 inline-flex flex-col items-center align-middle leading-tight">
        <span className="border-b-2 border-current px-1">{m[1]}</span><span className="px-1">{m[2]}</span>
      </span>
    ) : p;
  })}</>;
}
