import { PanelPageContent } from './panel_page_content.component';

// Desactiva navegación instantánea en esta página del panel (alineado con el layout admin).
export const instant = false;

// Página /panel: delega el render y acciones (logout) al componente cliente de contenido.
export default function PanelPage() {
  return <PanelPageContent />;
}
