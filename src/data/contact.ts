/** Enlaces de contacto. Devuelven null cuando el dato no permite ese canal: nunca se completa un dato que falta. */

export function telUrl(phone: string): string | null {
  const digits = phone.replace(/[^+\d]/g, "");
  return digits.replace(/\D/g, "").length >= 3 ? `tel:${digits}` : null;
}

/** WhatsApp exige el número con prefijo de país; sin «+» no se puede saber, así que no se ofrece. */
export function whatsappUrl(phone: string, text: string): string | null {
  const trimmed = phone.trim();
  if (!trimmed.startsWith("+")) return null;
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return null;
  const query = text.trim() ? `?text=${encodeURIComponent(text.trim())}` : "";
  return `https://wa.me/${digits}${query}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@,;:<>()]+@[^\s@,;:<>()]+\.[^\s@,;:<>()]{2,}$/.test(email.trim());
}

/** Abre el programa de correo del propio usuario; la plataforma no envía nada en su nombre. */
export function mailtoUrl(email: string, subject: string, body: string): string | null {
  if (!isValidEmail(email)) return null;
  return `mailto:${email.trim()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
