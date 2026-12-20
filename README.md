# Simulación 3D del Rover Perseverance en Marte

## Descripción del Proyecto
Este proyecto tiene como objetivo crear una **simulación interactiva en 3D del rover Perseverance** de la NASA explorando la superficie de Marte (Cráter Jezero).

## Objetivos Principales
- **Modelo 3D del Rover Perseverance**: Representación detallada del rover con sus 6 ruedas, sistema de suspensión *rocker-bogie*, mástil con cámaras (Mastcam-Z / SuperCam), brazo robótico y generador termoeléctrico (MMRTG).
- **Entorno Marciano**: Terreno 3D con relieve, rocas, cráteres, polvo marciano, iluminación realista (atmósfera rojiza/anaranjada) y cielo de Marte.
- **Física y Movimiento**:
  - Control manual del rover (avanzar, retroceder, girar, frenar).
  - Adaptación de las ruedas y suspensión al relieve del terreno.
  - Simulación básica de la gravedad marciana (~3.72 m/s²).
- **Cámaras e Interfaz (HUD)**:
  - Cámara orbital libre para inspeccionar el rover.
  - Cámara en primera persona desde el mástil (vista del rover).
  - Panel de telemetría (velocidad, inclinación, coordenadas, batería/estado).
- **Misiones / Interacciones** *(opcional / fases futuras)*:
  - Recolección de muestras de rocas con el brazo robótico.
  - Despliegue del helicóptero *Ingenuity*.

## Stack Tecnológico Sugerido
- **Web 3D**: Three.js (o React Three Fiber) + TypeScript / JavaScript.
- **Física**: Cannon-es o Rapier3D.
- **Interfaz**: HTML/CSS o React + Tailwind CSS.

## Próximos Pasos
1. Definir el stack tecnológico final (ej. Three.js puro vs. React Three Fiber).
2. Configurar la estructura inicial del proyecto.
3. Crear la escena básica con terreno marciano y luz direccional.
4. Incorporar o construir el modelo 3D del rover Perseverance y sus controles.
