"use client";
import { useState } from "react";
import Link from "next/link";
import { request } from "../../lib/client";
import { whatsappText } from "../../lib/store";

export default function Page() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [visible, setVisible] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("password") !== f.get("confirm")) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await request({
        action: "resetPassword",
        email: f.get("email"),
        code: f.get("code"),
        password: f.get("password"),
      });
      setDone(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="shell section login-layout">
      <div className="login-intro">
        <p className="eyebrow">Mi cuenta</p>
        <h1>Recupera tu acceso</h1>
        <ol className="plain-steps">
          <li>
            Escríbenos por WhatsApp desde el teléfono de tus pedidos e indica el
            correo de tu cuenta.
          </li>
          <li>
            Verificamos tus datos y te enviamos un código de 8 caracteres,
            válido por 30 minutos.
          </li>
          <li>Escribe aquí el código y tu nueva contraseña.</li>
        </ol>
        <a
          className="button ghost"
          href={whatsappText(
            "Hola, quiero recuperar el acceso a mi cuenta de la tienda. Mi correo es: ",
          )}
          target="_blank"
          rel="noopener noreferrer"
        >
          Pedir código por WhatsApp ↗
        </a>
      </div>
      <div className="panel login-panel">
        {done ? (
          <div role="status">
            <h2>Contraseña actualizada</h2>
            <p className="muted">
              Cerramos las sesiones anteriores por seguridad. Ya puedes entrar
              con tu nueva contraseña.
            </p>
            <Link className="button full" href="/login">
              Iniciar sesión
            </Link>
          </div>
        ) : (
          <form onSubmit={submit}>
            <h2>Nueva contraseña</h2>
            <label>
              Correo de tu cuenta
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength="200"
                required
              />
            </label>
            <label>
              Código de recuperación
              <input
                name="code"
                required
                autoComplete="one-time-code"
                placeholder="XXXX-XXXX"
                maxLength="12"
                spellCheck="false"
                autoCapitalize="characters"
              />
            </label>
            <label>
              Nueva contraseña (mínimo 10 caracteres)
              <input
                name="password"
                type={visible ? "text" : "password"}
                autoComplete="new-password"
                minLength="10"
                maxLength="200"
                required
              />
            </label>
            <label>
              Repite la contraseña
              <input
                name="confirm"
                type={visible ? "text" : "password"}
                autoComplete="new-password"
                minLength="10"
                maxLength="200"
                required
              />
            </label>
            <button
              type="button"
              className="text-button"
              aria-pressed={visible}
              onClick={() => setVisible(!visible)}
            >
              {visible ? "Ocultar contraseñas" : "Mostrar contraseñas"}
            </button>
            {error && (
              <p className="notice" role="alert">
                {error}
              </p>
            )}
            <button className="button full" disabled={busy}>
              {busy ? "Guardando…" : "Cambiar contraseña"}
            </button>
            <Link className="small" href="/login">
              Volver a iniciar sesión
            </Link>
          </form>
        )}
      </div>
    </section>
  );
}
