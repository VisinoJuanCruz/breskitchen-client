import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as AuthApi from "../../api/auth.api";
import "./form-login.css";

const LoginForm = ({ onLoginSuccess }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLoading) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await AuthApi.login(formData);

      if (response.success) {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("username", formData.username);

        onLoginSuccess(response);
        navigate("/");
      } else {
        setError("Usuario o contraseña incorrectos.");
      }
    } catch (err) {
      console.error("Error al iniciar sesión:", err);
      setError("No se pudo iniciar sesión. Verificá tu conexión e intentá nuevamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-logo">
          <img
            src="https://i.imgur.com/FS05DJJ.jpg"
            alt="Logo de Breskitchen"
          />
        </div>

        <header className="login-header">
          <span className="login-eyebrow">Breskitchen</span>
          <h1 className="login-title">Bienvenido</h1>
          <p>Ingresá a tu cuenta para administrar tu emprendimiento.</p>
        </header>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <div className="login-field">
            <label htmlFor="username">Usuario</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Ingresá tu usuario"
              autoComplete="username"
              autoFocus
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">Contraseña</label>

            <div className="login-password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Ingresá tu contraseña"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </div>

          <button
            className="login-submit-button"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>
      </section>
    </main>
  );
};

export default LoginForm;
