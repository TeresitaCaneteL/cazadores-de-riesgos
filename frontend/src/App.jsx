import { useEffect, useState } from "react";

export default function App() {
  const [token, setToken] = useState("");
  const [mission, setMission] = useState(null);
  const [selected, setSelected] = useState("");
  const [result, setResult] = useState(null);

  const [username, setUsername] = useState("player");
  const [password, setPassword] = useState("player123");
  const [loginMsg, setLoginMsg] = useState("");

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
        "Accept": "application/json",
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
  };

  const logout = () => {
    setToken("");
    setLoginMsg("Sesión cerrada.");
  };

  const loadNext = async () => {
    const res = await fetch("/api/v1/missions/next", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const data = await res.json();
    setMission(data);
    setSelected("");
    setResult(null);
  };

  const submit = async () => {
    const res = await fetch("/api/v1/missions/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        mission_id: mission.mission_id,
        selected_option_id: selected,
      }),
    });

    const data = await res.json();
    setResult(data);
  };

  useEffect(() => {
    loadNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ fontFamily: "system-ui", maxWidth: 860, margin: "40px auto", padding: 16 }}>
      <h1>🛡️ Cazadores de Riesgos</h1>

      <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Ingreso</h2>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto auto", gap: 8, alignItems: "end" }}>
          <div>
            <label style={{ display: "block", fontSize: 12, opacity: 0.8 }}>Usuario</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="player"
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12, opacity: 0.8 }}>Contraseña</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="player123"
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
            />
          </div>

          <button type="button" onClick={login} style={{ padding: "10px 14px" }}>
            Login
          </button>

          <button type="button" onClick={logout} style={{ padding: "10px 14px" }} disabled={!token}>
            Logout
          </button>
        </div>

        <div style={{ marginTop: 10, display: "flex", gap: 10, alignItems: "center" }}>
          <span>Token:</span>
          <b>{token ? "✅ Activo" : "❌ No"}</b>
          <span style={{ marginLeft: 12, opacity: 0.85 }}>{loginMsg}</span>
        </div>

        <div style={{ marginTop: 10, fontSize: 13, opacity: 0.85 }}>
          Tip: prueba con <b>player / player123</b> o <b>admin / admin123</b>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <button type="button" onClick={loadNext}>Siguiente misión</button>
      </div>

      {!mission ? (
        <p>Cargando...</p>
      ) : (
        <div style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
          <h2>{mission.title}</h2>
          <p>{mission.prompt}</p>

          <div style={{ display: "grid", gap: 8 }}>
            {mission.options?.map((opt) => (
              <label key={opt.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  type="radio"
                  name="opt"
                  value={opt.id}
                  checked={selected === opt.id}
                  onChange={() => setSelected(opt.id)}
                />
                <span><b>{opt.id}</b> {opt.text}</span>
              </label>
            ))}
          </div>

          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <button type="button" disabled={!selected} onClick={submit}>Enviar</button>
          </div>
        </div>
      )}

      {result && (
        <div style={{ marginTop: 16, border: "1px solid #ddd", borderRadius: 12, padding: 16 }}>
          <h3>Resultado</h3>
          <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
