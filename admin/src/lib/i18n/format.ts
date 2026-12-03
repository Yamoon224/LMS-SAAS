/** Remplace les `{nom}` d'un gabarit par les valeurs fournies (un nom inconnu reste tel quel). */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
