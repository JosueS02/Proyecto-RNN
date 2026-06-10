# CONSTITUCION_IA

Regla de Stack: Solo usar Python (FastAPI/TensorFlow) para la IA, Java (Spring Boot) para el Backend, y TypeScript (Angular) para el Frontend. No sugerir otras tecnologias.

Regla de Aislamiento: Nunca mezclar gestores de dependencias. Python usa requirements.txt, Java usa pom.xml, Angular usa package.json.

Regla de Comunicacion: El Frontend (Angular) NUNCA se comunica directamente con la IA (Python). Todo flujo de datos pasa obligatoriamente por el Backend (Spring Boot) mediante endpoints REST.

Regla de Alucinacion: Estrictamente prohibido inventar paquetes, librerias o versiones que no existan en los repositorios oficiales.
