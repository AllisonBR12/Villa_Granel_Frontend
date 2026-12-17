import { mock_shipping_address_repository } from '@/features/addresses/infrastructure/mock_shipping_address.repository';
import { AddressesManager } from '@/features/addresses/ui/addresses_manager.component';

// Página de direcciones (HU025): crea un repo mock y pasa la lista inicial al gestor (luego el hook maneja estado local).
export default function AddressesPage() {
  const repository = new mock_shipping_address_repository();
  const initial_addresses = repository.list();

  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-3xl border border-white/70 bg-white/45 p-6 shadow-xl shadow-[#1B4D3E]/10 backdrop-blur-md sm:p-8">
        <p className="font-sans text-sm font-medium tracking-[0.2em] text-[#1B4D3E]/80 uppercase">
          Mi cuenta
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[#1B4D3E] sm:text-4xl">
          Mis direcciones
        </h1>
        <p className="mt-2 font-sans text-sm text-[#1B2B22]/80">
          Agregá, editá o eliminá tus direcciones de envío.
        </p>
        <div className="mt-6">
          <AddressesManager initial_addresses={initial_addresses} />
        </div>
      </div>
    </main>
  );
}
