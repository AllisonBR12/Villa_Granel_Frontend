import Link from 'next/link';
import { GoogleButton } from '@/features/auth/ui/google_button.component';
import { LoginForm } from '@/features/auth/ui/login_form.component';

// Página de login (HU022): compone UI de auth con links a registro y recuperación (glassmorphism en contenedor).
export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center p-4">
      {/* Tarjeta translúcida central; los forms viven en features/auth/ui (no fetch directo aquí). */}
      <div className="w-full max-w-md rounded-3xl border border-white/70 bg-white/45 p-6 shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md sm:p-8">
        <p className="font-sans text-sm font-medium tracking-[0.2em] text-[#1B4D3E]/80 uppercase">
          Cuenta
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[#1B4D3E] sm:text-4xl">
          Iniciar sesión
        </h1>
        <div className="mt-6">
          <LoginForm />
        </div>
        {/* Separador visual entre login por correo y opción Google (mock). */}
        <div className="mt-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-white/70" />
          <span className="font-sans text-xs tracking-[0.2em] text-[#1B2B22]/60 uppercase">
            o
          </span>
          <span className="h-px flex-1 bg-white/70" />
        </div>
        <div className="mt-4">
          <GoogleButton />
        </div>
        <p className="mt-6 font-sans text-sm text-[#1B4D3E]/80">
          <Link
            href="/forgot-password"
            className="underline hover:text-[#1B4D3E]"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </p>
        <p className="mt-2 font-sans text-sm text-[#1B4D3E]/80">
          ¿No tenés cuenta?{' '}
          <Link href="/register" className="underline hover:text-[#1B4D3E]">
            Crear cuenta
          </Link>
        </p>
      </div>
    </main>
  );
}
