import { useEffect, useState } from "react";

export default function App() {
  const [token, setToken] = useState("");
  const [mission, setMission] = useState(null);
  const [selected, setSelected] = useState("");
  const [result, setResult] = useState(null);

  const [username, setUsername] = useState("player");
  const [password, setPassword] = useState("player123");
  const [loginMsg, setLoginMsg] = useState("");
  const [me, setMe] = useState(null);

  const [users, setUsers] = useState([]);
  const [adminMsg, setAdminMsg] = useState("");

  const [newUser, setNewUser] = useState({ username: "", password: "", role: "player" });
  const [resetPw, setResetPw] = useState({ username: "", new_password: "" });

  const apiFetch = async (url, options = {}) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.headers || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }

    if (!res.ok) {
      const msg = data?.detail ? data.detail : `HTTP ${res.status}`;
      throw new Error(msg);
    }
    return data;
  };

  const fetchMe = async (nextToken) => {
    try {
      // usa el token recién obtenido aunque setToken sea async
      const res = await fetch("/api/v1/auth/me", {
        headers: { Accept: "application/json", Authorization: `Bearer ${nextToken}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setMe(data);
    } catch (e) {
      console.error("Error /me:", e);
    }
  };

  const login = async () => {
    setLoginMsg("Iniciando sesión...");

    const body = new URLSearchParams();
    body.append("username", username);
    body.append("password", password);
    body.append("grant_type", "password");

    const res = await fetch("/api/v1/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body,
    });

    const text = await res.text();

    if (!res.ok) {
      console.error("Login failed:", res.status, text);
      setLoginMsg(`Login falló (${res.status}). Revisa consola (F12).`);
      return;
    }

    const data = JSON.parse(text);
    setToken(data.access_token);
    setLoginMsg("Login OK ✅");
    await fetchMe(data.access_token);
  };

  const logout = () => {
    setToken("");
    setMe(null);
    setUsers([]);
    setLoginMsg("Sesión cerrada.");
  };

  const loadUsers = async () => {
    setAdminMsg("Cargando usuarios...");
    try {
      const data = await apiFetch("/api/v1/admin/users", { method: "GET" });
      setUsers(data);
      setAdminMsg("Usuarios cargados ✅");
    } catch (e) {
      setAdminMsg(`Error: ${e.message}`);
    }
  };

  const createUser = async () => {
    setAdminMsg("Creando usuario...");
    try {
      await apiFetch("/api/v1/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
      setAdminMsg("Usuario creado ✅");
      setNewUser({ username: "", password: "", role: "player" });
      await loadUsers();
    } catch (e) {
      setAdminMsg(`Error: ${e.message}`);
    }
  };

  const toggleActive = async (uname, is_active) => {
    setAdminMsg("Actualizando...");
    try {
      await apiFetch(`/api/v1/admin/users/${uname}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !is_active }),
      });
      setAdminMsg("Actualizado ✅");
      await loadUsers();
    } catch (e) {
      setAdminMsg(`Error: ${e.message}`);
    }
  };

  const changeRole = async (uname, role) => {
    setAdminMsg("Actualizando rol...");
    try {
      await apiFetch(`/api/v1/admin/users/${uname}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      setAdminMsg("Rol actualizado ✅");
      await loadUsers();
    } catch (e) {
      setAdminMsg(`Error: ${e.message}`);
    }
  };

  const resetPassword = async () => {
    setAdminMsg("Reseteando password...");
    try {
      await apiFetch(`/api/v1/admin/users/${resetPw.username}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ new_password: resetPw.new_password }),
      });
      setAdminMsg("Password reseteada ✅");
      setResetPw({ username: "", new_password: "" });
    } catch (e) {
      setAdminMsg(`Error: ${e.message}`);
    }
  };

  const loadNext = async () => {
    try {
      const data = await apiFetch("/api/v1/missions/next", { method: "GET" });
      setMission(data);
      setSelected("");
      setResult(null);
    } catch (e) {
      console.error(e);
      setMission(null);
    }
  };

  const submit = async () => {
    try {
      const data = await apiFetch("/api/v1/missions/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mission_id: mission.mission_id,
          selected_option_id: selected,
        }),
      });
      setResult(data);
    } catch (e) {
      setResult({ ok: false, error: e.message });
    }
  };

  useEffect(() => {
    loadNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

 return (
  <div
    style={{
      fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
      maxWidth: 920,
      margin: "40px auto",
      padding: 16,
      background: "#0b0f14",
      color: "#e5e7eb",
      minHeight: "100vh",
    }}
  >
    {/* HEADER */}
    <div style={{ marginBottom: 20 }}>
      <h1 style={{ margin: 0, fontSize: 30, letterSpacing: -0.4 }}>
        🛡️ Cazadores de Riesgos
      </h1>
      <p style={{ marginTop: 6, fontSize: 13, opacity: 0.75 }}>
        Entrenamiento interactivo en decisiones de ciberseguridad
      </p>
    </div>

    {/* LOGIN CARD */}
    <div
      style={{
        background: "#111827",
        border: "1px solid #1f2937",
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
        boxShadow: "0 10px 40px rgba(0,0,0,.6)",
      }}
    >
      <h2 style={{ margin: 0, fontSize: 18 }}>Ingreso</h2>

      <div
        style={{
          marginTop: 14,
          display: "grid",
          gridTemplateColumns: "1fr 1fr auto auto",
          gap: 10,
          alignItems: "end",
        }}
      >
        <div>
          <label style={{ fontSize: 12, opacity: 0.7 }}>Usuario</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #374151",
              background: "#020617",
              color: "#e5e7eb",
            }}
          />
        </div>

        <div>
          <label style={{ fontSize: 12, opacity: 0.7 }}>Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #374151",
              background: "#020617",
              color: "#e5e7eb",
            }}
          />
        </div>

        <button
          onClick={login}
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid #22c55e",
            background: "#052e16",
            color: "#86efac",
            cursor: "pointer",
          }}
        >
          Login
        </button>

        <button
          onClick={logout}
          disabled={!token}
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid #374151",
            background: token ? "#020617" : "#020617",
            color: token ? "#e5e7eb" : "#6b7280",
            cursor: token ? "pointer" : "not-allowed",
          }}
        >
          Logout
        </button>
      </div>

      <div style={{ marginTop: 10, fontSize: 13, opacity: 0.8 }}>
        {loginMsg}
      </div>

      {token && (
        <div
          style={{
            marginTop: 10,
            padding: "10px 12px",
            borderRadius: 12,
            background: "#020617",
            border: "1px solid #1f2937",
            fontSize: 13,
          }}
        >
          Sesión: <b>{me?.username}</b> · Rol:{" "}
          <b style={{ color: me?.role === "admin" ? "#60a5fa" : "#86efac" }}>
            {me?.role}
          </b>
        </div>
      )}
    </div>

    {/* ADMIN PANEL (completo) */}
{token && me?.role === "admin" && (
  <div
    style={{
      background: "#0b1220",
      border: "1px solid #1e293b",
      borderRadius: 16,
      padding: 16,
      boxShadow: "0 10px 40px rgba(0,0,0,.6)",
      marginBottom: 16,
    }}
  >
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
      <h2 style={{ margin: 0, color: "#60a5fa" }}>👮 Panel Administrador</h2>

      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={loadUsers}
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid #60a5fa",
            background: "#020617",
            color: "#bfdbfe",
            cursor: "pointer",
          }}
        >
          Cargar usuarios
        </button>
        <span style={{ fontSize: 13, opacity: 0.85 }}>{adminMsg}</span>
      </div>
    </div>

    {/* Crear usuario */}
    <div
      style={{
        marginTop: 14,
        padding: 12,
        borderRadius: 14,
        background: "#020617",
        border: "1px solid #1e293b",
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 10, color: "#bfdbfe" }}>Crear usuario</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 10, alignItems: "end" }}>
        <div>
          <label style={{ fontSize: 12, opacity: 0.7 }}>Usuario</label>
          <input
            value={newUser.username}
            onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #334155",
              background: "#0b1220",
              color: "#e5e7eb",
            }}
          />
        </div>

        <div>
          <label style={{ fontSize: 12, opacity: 0.7 }}>Password</label>
          <input
            type="password"
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #334155",
              background: "#0b1220",
              color: "#e5e7eb",
            }}
          />
        </div>

        <div>
          <label style={{ fontSize: 12, opacity: 0.7 }}>Rol</label>
          <select
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #334155",
              background: "#0b1220",
              color: "#e5e7eb",
            }}
          >
            <option value="player">player</option>
            <option value="admin">admin</option>
          </select>
        </div>

        <button
          type="button"
          onClick={createUser}
          disabled={!newUser.username || !newUser.password}
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid #60a5fa",
            background: !newUser.username || !newUser.password ? "#111827" : "#0b3b74",
            color: !newUser.username || !newUser.password ? "#6b7280" : "#bfdbfe",
            cursor: !newUser.username || !newUser.password ? "not-allowed" : "pointer",
          }}
        >
          Crear
        </button>
      </div>
    </div>

    {/* Reset password */}
    <div
      style={{
        marginTop: 12,
        padding: 12,
        borderRadius: 14,
        background: "#020617",
        border: "1px solid #1e293b",
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 10, color: "#bfdbfe" }}>Reset password</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 10, alignItems: "end" }}>
        <div>
          <label style={{ fontSize: 12, opacity: 0.7 }}>Usuario</label>
          <input
            value={resetPw.username}
            onChange={(e) => setResetPw({ ...resetPw, username: e.target.value })}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #334155",
              background: "#0b1220",
              color: "#e5e7eb",
            }}
          />
        </div>

        <div>
          <label style={{ fontSize: 12, opacity: 0.7 }}>Nueva password</label>
          <input
            type="password"
            value={resetPw.new_password}
            onChange={(e) => setResetPw({ ...resetPw, new_password: e.target.value })}
            style={{
              width: "100%",
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #334155",
              background: "#0b1220",
              color: "#e5e7eb",
            }}
          />
        </div>

        <button
          type="button"
          onClick={resetPassword}
          disabled={!resetPw.username || !resetPw.new_password}
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid #60a5fa",
            background: !resetPw.username || !resetPw.new_password ? "#111827" : "#0b3b74",
            color: !resetPw.username || !resetPw.new_password ? "#6b7280" : "#bfdbfe",
            cursor: !resetPw.username || !resetPw.new_password ? "not-allowed" : "pointer",
          }}
        >
          Reset
        </button>
      </div>
    </div>

    {/* Tabla usuarios + acciones */}
    <div
      style={{
        marginTop: 14,
        borderRadius: 14,
        overflow: "hidden",
        border: "1px solid #1e293b",
        background: "#020617",
      }}
    >
      {users.length === 0 ? (
        <div style={{ padding: 12, opacity: 0.8 }}>No hay usuarios cargados.</div>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
  <thead style={{ background: "#0b1220" }}>
    <tr>
      <th style={{ textAlign: "left", padding: 10, color: "#bfdbfe" }}>Usuario</th>
      <th style={{ textAlign: "left", padding: 10, color: "#bfdbfe" }}>Rol</th>

      {/* ✅ NUEVO */}
      <th style={{ textAlign: "left", padding: 10, color: "#bfdbfe" }}>Score</th>

      <th style={{ textAlign: "left", padding: 10, color: "#bfdbfe" }}>Activo</th>
      <th style={{ textAlign: "left", padding: 10, color: "#bfdbfe" }}>Acciones</th>
    </tr>
  </thead>

  <tbody>
    {users.map((u) => (
      <tr key={u.username} style={{ borderTop: "1px solid #0b1220" }}>
        <td style={{ padding: 10 }}><b>{u.username}</b></td>

        <td style={{ padding: 10 }}>
          <select
            value={u.role}
            onChange={(e) => changeRole(u.username, e.target.value)}
            style={{
              padding: "8px 10px",
              borderRadius: 10,
              border: "1px solid #334155",
              background: "#0b1220",
              color: "#e5e7eb",
            }}
          >
            <option value="player">player</option>
            <option value="admin">admin</option>
          </select>
        </td>

        {/* ✅ NUEVO */}
        <td style={{ padding: 10 }}>
          <span
            style={{
              padding: "4px 10px",
              borderRadius: 999,
              border: "1px solid #334155",
              background: "#0b1220",
              color: "#e5e7eb",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {u.score ?? 0}
          </span>
        </td>

        <td style={{ padding: 10 }}>{u.is_active ? "✅" : "❌"}</td>

        <td style={{ padding: 10 }}>
          <button
            type="button"
            onClick={() => toggleActive(u.username, u.is_active)}
            style={{
              padding: "8px 10px",
              borderRadius: 10,
              border: "1px solid #334155",
              background: "#0b1220",
              color: "#e5e7eb",
              cursor: "pointer",
            }}
          >
            {u.is_active ? "Desactivar" : "Activar"}
          </button>
        </td>
      </tr>
    ))}
  </tbody>
</table>

      )}
    </div>

    <div style={{ marginTop: 10, fontSize: 12, opacity: 0.7 }}>
      Tip: después de crear/resetear, presiona <b>Cargar usuarios</b> para refrescar la tabla.
    </div>
  </div>
)}


    {/* MISSIONS (PLAYER ONLY) */}
    {token && me?.role !== "admin" && (
      <div
        style={{
          background: "#020617",
          border: "1px solid #1f2937",
          borderRadius: 16,
          padding: 16,
          boxShadow: "0 10px 40px rgba(0,0,0,.6)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2 style={{ margin: 0, color: "#86efac" }}>🎯 Misión</h2>
          <button
            onClick={loadNext}
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #22c55e",
              background: "#052e16",
              color: "#86efac",
            }}
          >
            Siguiente
          </button>
        </div>

        {!mission ? (
          <p style={{ marginTop: 12, opacity: 0.7 }}>Cargando...</p>
        ) : (
          <>
            <h3 style={{ marginTop: 12 }}>{mission.title}</h3>
            <p style={{ opacity: 0.85 }}>{mission.prompt}</p>

            <div style={{ display: "grid", gap: 8 }}>
              {mission.options.map((opt) => (
                <label
                  key={opt.id}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: "1px solid #1f2937",
                    background:
                      selected === opt.id ? "#052e16" : "#020617",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="radio"
                    checked={selected === opt.id}
                    onChange={() => setSelected(opt.id)}
                    style={{ marginRight: 8 }}
                  />
                  <b>{opt.id}</b> {opt.text}
                </label>
              ))}
            </div>

            <button
              disabled={!selected}
              onClick={submit}
              style={{
                marginTop: 12,
                padding: "10px 14px",
                borderRadius: 10,
                border: "1px solid #374151",
                background: selected ? "#111827" : "#020617",
                color: selected ? "#e5e7eb" : "#6b7280",
              }}
            >
              Enviar
            </button>

            {result && (
  <div
    style={{
      marginTop: 16,
      padding: 16,
      borderRadius: 16,
      background: result.correct ? "#052e16" : "#2e0b0b",
      border: result.correct
        ? "1px solid #22c55e"
        : "1px solid #ef4444",
      boxShadow: "0 10px 30px rgba(0,0,0,.6)",
    }}
  >
    {/* Header resultado */}
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "wrap",
      }}
    >
      <h3
        style={{
          margin: 0,
          fontSize: 18,
          color: result.correct ? "#86efac" : "#fecaca",
        }}
      >
        {result.correct ? "✅ Respuesta correcta" : "❌ Respuesta incorrecta"}
      </h3>

      <div
        style={{
          padding: "6px 12px",
          borderRadius: 999,
          background: "#020617",
          border: "1px solid #1f2937",
          fontSize: 13,
        }}
      >
        Score total:{" "}
        <b style={{ color: "#e5e7eb" }}>{result.score_total}</b>
      </div>
    </div>

    {/* Feedback */}
    <p
      style={{
        marginTop: 10,
        fontSize: 14,
        opacity: 0.9,
        lineHeight: 1.4,
      }}
    >
      {result.feedback}
    </p>

    {/* Delta */}
    <div
      style={{
        marginTop: 12,
        display: "flex",
        gap: 12,
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      <div
        style={{
          padding: "10px 14px",
          borderRadius: 12,
          background: "#020617",
          border: "1px solid #1f2937",
          fontSize: 14,
        }}
      >
        {result.score_delta >= 0 ? "➕" : "➖"}{" "}
        <b
          style={{
            color: result.score_delta >= 0 ? "#86efac" : "#fecaca",
            fontSize: 16,
          }}
        >
          {result.score_delta}
        </b>{" "}
        puntos
      </div>

      <div style={{ fontSize: 12, opacity: 0.7 }}>
        Misión: <code>{result.mission_id.slice(0, 8)}…</code>
      </div>
    </div>
  </div>
)}

          </>
        )}
      </div>
    )}
  </div>
);


}
