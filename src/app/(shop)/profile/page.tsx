import { MOCK_USER_PROFILE } from '@/features/users/infrastructure/mock_user_profile';
import { ProfileForm } from '@/features/users/ui/profile_form.component';

// Página de Mi Perfil (HU024): composición raíz inyecta el mock al form (la ui no importa el mock directo).
export default function ProfilePage() {
  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-3xl border border-white/70 bg-white/45 p-6 shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md sm:p-8">
        <p className="font-sans text-sm font-medium tracking-[0.2em] text-[#1B4D3E]/80 uppercase">
          Mi cuenta
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[#1B4D3E] sm:text-4xl">
          Mi perfil
        </h1>
        <p className="mt-2 font-sans text-sm text-[#1B2B22]/80">
          Actualizá tus datos y tu contraseña.
        </p>
        <div className="mt-6">
          <ProfileForm profile={MOCK_USER_PROFILE} />
        </div>
      </div>
    </main>
  );
}
