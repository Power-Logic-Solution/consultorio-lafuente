# Consultorio Dental — sistema de gestión

Sistema web para manejar un consultorio odontológico. Hecho por **Power Logic Solutions**.

- **Agenda** por día y semana, con varios dentistas, estados de cita (programada, confirmada, atendida, no asistió, cancelada) y aviso de citas que se cruzan.
- **Recordatorios por WhatsApp** con un clic (mensaje listo, configurable) y por correo.
- **Doctores**: ficha de cada doctor (especialidad, matrícula, contacto, color en la agenda, días y horario de atención, comisión), con sus citas, pacientes atendidos y producción del mes. Avisa si se agenda una cita fuera de su horario.
- **Pacientes**: datos personales, contacto, contacto de emergencia, antecedentes médicos y alertas (alergias, diabetes, embarazo…).
- **Odontograma** (dentición permanente y temporal).
- **Historia clínica**: consultas con diagnóstico, tratamiento, piezas, indicaciones / receta imprimible y próximo control.
- **Plan de tratamiento y presupuesto** imprimible, con catálogo de precios.
- **Planes de cuotas**: un tratamiento se divide en cuotas (con cuota inicial opcional, mensual, quincenal o semanal). Cada pago completa las cuotas en orden y se ven las pagadas, la próxima y las vencidas.
- **Pagos**: recibos imprimibles, saldo por paciente, ingresos del mes por método y exportación a Excel (CSV).
- **Inicio**: citas de hoy, recordatorios de mañana, controles pendientes, cumpleaños, ingresos y cuentas por cobrar.
- **Archivos privados** por paciente (radiografías, fotos, PDF).
- Respaldo y restauración de datos. Funciona en computadora, tablet y celular.

## Modo demostración
Con `config.js` vacío, el sistema funciona sin servidor y guarda todo en el navegador.
Sirve para mostrarlo a un cliente (botón **Cargar datos de ejemplo**). **No usar así con pacientes reales.**

## Instalar para un consultorio (≈ 15 minutos)

Cada consultorio tiene **su propia copia** del sistema y **su propia base de datos**: los datos de un
consultorio nunca se mezclan con los de otro.

### 1. Base de datos (Supabase)
1. Crea un proyecto en https://supabase.com (idealmente con una cuenta del consultorio). Región: *South America (São Paulo)*.
2. **SQL Editor → New query**, pega y ejecuta:

```sql
do $$
declare t text;
begin
  foreach t in array array['pacientes','citas','consultas','tratamientos','pagos','ajustes','papelera'] loop
    execute format('create table if not exists %I (id text primary key, data jsonb not null, updated_at timestamptz default now())', t);
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "solo usuarios" on %I', t);
    execute format('create policy "solo usuarios" on %I for all to authenticated using (true) with check (true)', t);
    execute format('revoke all on %I from anon', t);
    execute format('grant select, insert, update, delete on %I to authenticated', t);
    begin
      execute format('alter publication supabase_realtime add table %I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

insert into storage.buckets (id, name, public) values ('archivos', 'archivos', false)
  on conflict (id) do update set public = false;
drop policy if exists "archivos usuarios" on storage.objects;
create policy "archivos usuarios" on storage.objects for all to authenticated
  using (bucket_id = 'archivos') with check (bucket_id = 'archivos');
```

3. **Authentication → Sign In / Providers → Email**: desactiva **Allow new users to sign up**.
4. **Authentication → Users → Add user → Create new user** para cada persona del consultorio (marca **Auto Confirm User**).
5. **Authentication → URL Configuration**: pon la dirección de la página en **Site URL** y en **Redirect URLs**.
6. **Project Settings → API**: copia **Project URL** y la clave **publishable / anon** (nunca la `secret` / `service_role`).

### 2. Página
1. Copia este repositorio (por ejemplo con **Use this template** o un fork) con el nombre del consultorio.
2. En `config.js` pega la URL y la clave publishable, y el nombre y color del consultorio.
3. **Settings → Pages**: *Deploy from a branch*, rama `main`, carpeta `/ (root)`.
4. Entra con un usuario, ve a **Ajustes** y configura horario, dentistas, precios y el mensaje de WhatsApp.

### 3. App en el celular
El sistema se instala como app (ícono propio y pantalla completa), sin pasar por Play Store.
1. En `manifest.json` cambia `name` y `short_name` por el nombre del consultorio (y `theme_color` si usa otro color).
2. En Android: abrir la dirección en Chrome → menú ⋮ → **Instalar app**. También desde **Ajustes → App en el celular → Instalar app**.
3. En iPhone: abrir en Safari → **Compartir** → **Agregar a inicio**.

`sw.js` solo guarda en caché los archivos del sitio, nunca los datos de pacientes.

## Papelera y respaldos
- **Papelera:** lo que se elimina (pacientes, citas, consultas, tratamientos, pagos) queda 30 días en **Ajustes → Papelera** y se restaura con un clic. La tabla `papelera` ya está en el SQL de instalación.
  En una instalación anterior, vuelve a ejecutar el SQL de instalación: no borra nada y crea la tabla que falta.
- **Respaldo automático diario:** se configura en el repositorio privado `respaldos-consultorios` (ver su README). Usa un usuario de base de datos que solo puede leer.

## Seguridad y privacidad
- Los datos solo los pueden leer o modificar usuarios con sesión (políticas RLS en la base de datos).
- Los archivos están en un depósito privado y se abren con enlaces que vencen en 5 minutos.
- El registro público está desactivado: solo el administrador crea usuarios.
- Recomendado para uso real: plan **Pro** de Supabase (copias de seguridad diarias y sin pausa por inactividad)
  y descargar un respaldo desde **Ajustes** periódicamente.
