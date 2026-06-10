package com.proyecto.crypto.controllers;

import com.proyecto.crypto.dto.HistorialRequestDTO;
import com.proyecto.crypto.services.PrediccionService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "http://localhost:4200")
public class PrediccionController {

    private final PrediccionService prediccionService;

    public PrediccionController(PrediccionService prediccionService) {
        this.prediccionService = prediccionService;
    }

    @PostMapping("/predecir")
    public ResponseEntity<Object> predecir(@Valid @RequestBody HistorialRequestDTO historial) {
        return prediccionService.predecir(historial);
    }
}
