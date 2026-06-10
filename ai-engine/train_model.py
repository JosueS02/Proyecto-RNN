from pathlib import Path

import pandas as pd
from joblib import dump
from sklearn.preprocessing import MinMaxScaler
import tensorflow as tf


def crear_ventanas(series, ventana):
    # Genera pares (X, y) usando una ventana deslizante fija.
    x, y = [], []
    for i in range(ventana, len(series)):
        x.append(series[i - ventana:i, 0])
        y.append(series[i, 0])
    x = tf.convert_to_tensor(x, dtype=tf.float32)
    y = tf.convert_to_tensor(y, dtype=tf.float32)
    # Keras espera [muestras, pasos de tiempo, features]
    x = tf.reshape(x, (x.shape[0], x.shape[1], 1))
    return x, y


def main():
    base_dir = Path(__file__).resolve().parent
    data_path = base_dir / "data" / "raw" / "BTCUSDT-1m.csv"
    df = pd.read_csv(data_path)
    df = df.tail(200_000)
    df = df[["close"]]

    # Escala los precios entre 0 y 1 y guarda el scaler.
    scaler = MinMaxScaler(feature_range=(0, 1))
    scaled = scaler.fit_transform(df.values)
    dump(scaler, base_dir / "app" / "scaler.pkl")

    # Crea ventanas de 60 pasos para predecir el paso siguiente.
    x_train, y_train = crear_ventanas(scaled, ventana=60)

    # Define el modelo secuencial con capas LSTM y Dense.
    model = tf.keras.Sequential([
        tf.keras.layers.LSTM(50, return_sequences=True, input_shape=(x_train.shape[1], 1)),
        tf.keras.layers.LSTM(50),
        tf.keras.layers.Dense(25),
        tf.keras.layers.Dense(1),
    ])

    model.compile(optimizer="adam", loss="mean_squared_error")

    # Entrena pocas epochs para un primer prototipo rapido.
    model.fit(x_train, y_train, batch_size=32, epochs=3, verbose=1)

    # Guarda el modelo entrenado en la carpeta app/.
    model.save(base_dir / "app" / "modelo_rnn.h5")


if __name__ == "__main__":
    main()
