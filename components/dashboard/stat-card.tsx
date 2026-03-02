export function StatCard({
  label,
  value,
  tone = 'default'
}: {
  label: string;
  value: string | number;
  tone?: 'default' | 'primary' | 'accent';
}) {
  const classes = {
    default: 'border-slate-200 bg-white text-dark',
    primary: 'border-rose-200 bg-rose-50 text-rose-900',
    accent: 'border-amber-200 bg-amber-50 text-amber-900'
  } as const;

  return (
    <article className={`card border ${classes[tone]}`}>
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-3 text-3xl font-black">{value}</p>
    </article>
  );
}
