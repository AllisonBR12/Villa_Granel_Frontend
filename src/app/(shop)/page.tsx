import { ResponsiveImage } from '@/shared/ui/responsive_image.component';
import { UIShowcase } from './ui_showcase.component';

const HOME_HIGHLIGHTS = [
  {
    title: 'Productos a granel',
    description:
      'ComprÃ¡ la cantidad que necesitÃ¡s, con frescura y menos desperdicio.',
  },
  {
    title: 'Calidad natural',
    description:
      'SelecciÃ³n cuidada de especias, semillas, granos e infusiones.',
  },
  {
    title: 'Consumo consciente',
    description:
      'Una forma mÃ¡s cercana y responsable de elegir lo que llevÃ¡s a tu mesa.',
  },
];

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col gap-8 py-10 sm:py-14">
      <section className="rounded-3xl border border-white/70 bg-white/45 p-6 shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md sm:p-10">
        <div className="grid gap-6 sm:grid-cols-[1.2fr_1fr] sm:items-center">
          <div>
            <p className="font-sans text-sm font-medium tracking-[0.2em] text-[#1B4D3E]/80 uppercase">
              Despensa y vida sana
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold text-[#1B4D3E] sm:text-5xl">
              Villa Granel
            </h1>
            <p className="mt-4 max-w-2xl font-sans text-base text-[#1B2B22]/80 sm:text-lg">
              Condimentos, especias, semillas, frutos secos e infusiones para
              una vida mÃ¡s consciente y saludable.
            </p>
          </div>
          <ResponsiveImage
            src="/hero.png"
            alt="Productos a granel de Villa Granel"
            width={740}
            height={464}
            sizes="(max-width: 640px) 100vw, 45vw"
            above_the_fold
            className="w-full rounded-2xl border border-white/60 object-cover shadow-lg shadow-[#1B4D3E]/10"
          />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {HOME_HIGHLIGHTS.map((item) => (
          <article
            key={item.title}
            className="rounded-2xl border border-white/60 bg-white/35 p-5 shadow-lg shadow-[#1B4D3E]/10 backdrop-blur-md"
          >
            <h2 className="font-display text-2xl font-semibold text-[#1B4D3E]">
              {item.title}
            </h2>
            <p className="mt-2 font-sans text-sm text-[#1B2B22]/80">
              {item.description}
            </p>
          </article>
        ))}
      </section>
      <UIShowcase />
    </main>
  );
}
