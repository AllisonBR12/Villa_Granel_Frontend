import Link from 'next/link';
import { RegisterComposition } from './register_composition.component';

// Página de registro (HU021): agrupa formulario de cuenta + dirección en tarjeta glassmorphism.
export default function RegisterPage() {
  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-3xl border border-white/70 bg-white/45 p-6 shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md sm:p-8">
        <p className="font-sans text-sm font-medium tracking-[0.2em] text-[#1B4D3E]/80 uppercase">
          Cuenta
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[#1B4D3E] sm:text-4xl">
          Crear cuenta
        </h1>
        <p className="mt-2 font-sans text-sm text-[#1B2B22]/80">
          Datos de cliente y dirección de envío.
        </p>
        {/* Composición cliente inyecta los repos HTTP; page.tsx sigue siendo Server Component. */}
        <div className="mt-6">
          <RegisterComposition />
        </div>
        <p className="mt-6 font-sans text-sm text-[#1B2B22]/80">
          ¿Ya tenés cuenta?{' '}
          <Link href="/login" className="underline hover:text-[#1B4D3E]">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </main>
  );
}
