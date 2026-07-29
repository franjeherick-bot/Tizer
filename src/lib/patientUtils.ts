export function generatePatientSyncId(name: string, birthDate: string): string {
  const cleanName = name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
  const cleanDate = birthDate.trim().replace(/[^0-9]/g, '');
  return `patient_${cleanName}_${cleanDate}`;
}

export function formatBirthDate(dateStr?: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}
