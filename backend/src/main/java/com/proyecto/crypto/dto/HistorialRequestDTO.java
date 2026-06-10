package com.proyecto.crypto.dto;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.validation.constraints.NotEmpty;

public class HistorialRequestDTO {

    @NotEmpty(message = "El historial no puede estar vacio")
    @JsonProperty("historial_precios")
    private List<Double> historialPrecios;

    public List<Double> getHistorialPrecios() {
        return historialPrecios;
    }

    public void setHistorialPrecios(List<Double> historialPrecios) {
        this.historialPrecios = historialPrecios;
    }
}
