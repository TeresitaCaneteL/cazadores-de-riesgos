from uuid import uuid4, UUID
from app.schemas.missions import MissionOut, MissionOption, MissionSubmitOut

# En el siguiente paso lo llevamos a DB.
# Por ahora: misión fija en memoria, con ID generado al arrancar.
MISSION_ID = uuid4()

def get_next_mission() -> MissionOut:
    return MissionOut(
        mission_id=MISSION_ID,
        mission_type="phishing",
        title="Phishing Express",
        prompt=(
            "Te llega un correo: 'Tu cuenta será suspendida hoy. "
            "Confirma tu contraseña aquí: http://seguridad-empresa.verify-login.com'. "
            "¿Qué haces?"
        ),
        options=[
            MissionOption(id="A", text="Hago clic y confirmo rápido para evitar el bloqueo."),
            MissionOption(id="B", text="Reviso el dominio, reporto a TI/seguridad y no hago clic."),
            MissionOption(id="C", text="Reenvío a mis compañeros para que estén atentos y prueben el link."),
        ],
    )

def submit_mission(mission_id: UUID, selected_option_id: str) -> MissionSubmitOut:
    # Validación básica: misión debe coincidir con la entregada
    if mission_id != MISSION_ID:
        return MissionSubmitOut(
            mission_id=mission_id,
            correct=False,
            score_delta=0,
            feedback="Esta misión no existe o expiró. Pide una nueva.",
        )

    correct = (selected_option_id.upper() == "B")
    if correct:
        return MissionSubmitOut(
            mission_id=mission_id,
            correct=True,
            score_delta=100,
            feedback="✅ Bien: verificaste el dominio y seguiste el canal correcto de reporte.",
        )
    return MissionSubmitOut(
        mission_id=mission_id,
        correct=False,
        score_delta=-25,
        feedback="❌ Riesgo: no interactúes con enlaces sospechosos. Verifica y reporta.",
    )
