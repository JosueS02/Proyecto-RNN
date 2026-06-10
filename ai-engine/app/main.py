from pathlib import Path

from fastapi import FastAPI, HTTPException
import numpy as np
from pydantic import BaseModel, Field, field_validator
from joblib import load
from tensorflow.keras.models import load_model

app = FastAPI()

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "modelo_rnn.h5"
SCALER_PATH = BASE_DIR / "scaler.pkl"

model = load_model(MODEL_PATH)
scaler = load(SCALER_PATH)


class SecuenciaDatos(BaseModel):
    historial_precios: list[float] = Field(min_length=1)

    model_config = {
        "json_schema_extra": {
            "example": {
                "historial_precios": [
                    34000.0, 34001.0, 34002.0, 34003.0, 34004.0, 34005.0,
                    34006.0, 34007.0, 34008.0, 34009.0, 34010.0, 34011.0,
                    34012.0, 34013.0, 34014.0, 34015.0, 34016.0, 34017.0,
                    34018.0, 34019.0, 34020.0, 34021.0, 34022.0, 34023.0,
                    34024.0, 34025.0, 34026.0, 34027.0, 34028.0, 34029.0,
                    34030.0, 34031.0, 34032.0, 34033.0, 34034.0, 34035.0,
                    34036.0, 34037.0, 34038.0, 34039.0, 34040.0, 34041.0,
                    34042.0, 34043.0, 34044.0, 34045.0, 34046.0, 34047.0,
                    34048.0, 34049.0, 34050.0, 34051.0, 34052.0, 34053.0,
                    34054.0, 34055.0, 34056.0, 34057.0, 34058.0, 34059.0
                ]
            }
        }
    }

    @field_validator("historial_precios")
    @classmethod
    def validar_precios_positivos(cls, valores):
        if len(valores) != 60:
            raise ValueError(
                "El modelo requiere exactamente 60 minutos de historial. Se recibieron: "
                + str(len(valores))
            )
        if any(valor <= 0 for valor in valores):
            raise ValueError("Los precios deben ser estrictamente valores positivos")
        return valores


@app.get("/")
def health_check():
    return {"status": "IA Engine Online"}


@app.post("/predecir")
def predecir(payload: SecuenciaDatos):
    try:
        total = len(payload.historial_precios)
        data = np.array(payload.historial_precios, dtype=np.float32).reshape(-1, 1)
        scaled = scaler.transform(data)
        model_input = scaled.reshape(1, scaled.shape[0], 1)
        prediction = model.predict(model_input, verbose=0)
        real_price = scaler.inverse_transform(prediction)[0, 0]
        return {"prediccion": float(real_price), "tamanio_historial": total}
    except Exception:
        raise HTTPException(status_code=500, detail="Error al procesar la prediccion")
