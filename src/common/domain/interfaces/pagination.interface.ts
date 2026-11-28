/**
 * Página que se pide de un listado (`page` empieza en 1).
 */
export interface PaginationType {
  page: number;
  limit: number;
}

/**
 * Página de un listado con el total de registros, para que el cliente calcule el número de páginas.
 */
export interface PaginatedType<T> extends PaginationType {
  items: T[];
  total: number;
}
