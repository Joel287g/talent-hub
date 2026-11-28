/**
 * Reglas de negocio de las plantillas de ofertas, compartidas por la entidad, los DTOs y los schemas.
 * Los límites del contenido (puestos, textos, importes) son los de las ofertas (`JOB_OFFER_RULES`).
 */
export const JOB_TEMPLATE_RULES = {
  //* Plantillas que puede tener cada perfil (personal o cada empresa), para que no se acumulen sin límite
  MAX_TEMPLATES_PER_PROFILE: 20,
} as const;
