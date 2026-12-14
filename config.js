// Configuración de esta instalación (una por consultorio).
// - Deja supabaseUrl y supabaseKey vacíos para el MODO DEMOSTRACIÓN (datos solo en este navegador).
// - Con Supabase, los datos se comparten entre los usuarios del consultorio y piden usuario y contraseña.
//   Usa SOLO la clave pública "publishable" / "anon" (nunca la "secret" / "service_role").
window.DENTAL_CONFIG = {
  supabaseUrl: "https://qnridenfhjtaprlsppin.supabase.co",
  supabaseKey: "sb_publishable_cSZhiQECjF6t3jtng1zwcw_Bqw8KC9W",
  // Nombre y color que se muestran antes de iniciar sesión (luego se pueden cambiar en Ajustes)
  nombre: "Consultorio Dental La Fuente",
  color: "#0f766e",
  demo: false
};
