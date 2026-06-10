package com.proyecto.crypto.services;

import com.proyecto.crypto.dto.HistorialRequestDTO;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Service
public class PrediccionService {

    private static final String PYTHON_URL = "http://localhost:8000/predecir";
    private final RestTemplate restTemplate;

    public PrediccionService() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(5000);
        this.restTemplate = new RestTemplate(factory);
    }

    public ResponseEntity<Object> predecir(HistorialRequestDTO historial) {
        try {
            ResponseEntity<Object> response = restTemplate.postForEntity(PYTHON_URL, historial, Object.class);
            return ResponseEntity.status(response.getStatusCode()).body(response.getBody());
        } catch (RestClientException ex) {
            Map<String, String> errorBody = Map.of("error", "El motor de IA esta fuera de linea");
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(errorBody);
        }
    }
}
