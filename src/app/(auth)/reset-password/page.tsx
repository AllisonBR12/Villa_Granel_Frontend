import Link from 'next/link';
import { ResetPasswordForm } from '@/features/auth/ui/reset_password.component';

// Página de nueva contraseña (HU022): misma pantalla aplica también para colaborador recién creado según historia.
export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-white/70 bg-white/45 p-6 shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md sm:p-8">
        <p className="font-sans text-sm font-medium tracking-[0.2em] text-[#1B4D3E]/80 uppercase">
          Cuenta
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[#1B4D3E] sm:text-4xl">
          Nueva contraseña
        </h1>
        <p className="mt-2 font-sans text-sm text-[#1B2B22]/80">
          Definí tu nueva contraseña (también aplica para acceso de colaborador
          recién creado).
        </p>
        <div className="mt-6">
          <ResetPasswordForm />
        </div>
        <p className="mt-6 font-sans text-sm text-[#1B2B22]/80">
          <Link href="/login" className="underline hover:text-[#1B4D3E]">
            Volver a iniciar sesión
          </Link>
        </p>
      </div>
    </main>
  );
}
