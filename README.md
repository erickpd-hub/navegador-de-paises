# Navegador de Países

Una aplicación de alta calidad desarrollada en **Angular 18** para explorar países, ver sus detalles y descubrir similitudes, construida como parte del Desafío Técnico de Enacment.

## Alcance del Desafío y Suposiciones
- **Objetivo**: Entregar una aplicación Angular pulida y moderna.
- **Suposiciones**:
  - Se utiliza la API `REST Countries v3.1`.
  - La similitud entre países se calcula en el lado del cliente (dado el dataset pequeño de ~250 países).
  - "Sin librerías de pago" implica el uso de CSS nativo y soluciones ligeras.

## Arquitectura y Tecnologías
- **Framework**: **Angular 18** (aprovechando las últimas características).
- **Estructura**: Basada en características (`features/`, `core/`, `shared/`).
- **Gestión de Estado**: **RxJS + Signals**. Se evitó NgRx/Elf para no sobredimensionar la solución para este alcance.
- **Componentes**: Arquitectura **Standalone Components** (sin NgModules).
- **Estilos**: **CSS Vanilla** con Variables CSS para temas (Dark/Light Mode). Diseño Grid/Flexbox responsivo.
- **Seguridad**: Implementación de CSP (Content Security Policy) y auditoría de dependencias.

## Funcionalidades (Features)

### Exploración y Búsqueda
- **Listado de Países**: Carga eficiente con "Infinite Scroll" (simulado o paginación por lotes).
- **Filtros**: Filtrado por **Región** (África, América, Asia, etc.) mediante un dropdown personalizado.
- **Búsqueda**: Búsqueda en tiempo real por nombre de país.

### Detalles Profundos
- **Vista Detallada**: Información completa incluyendo capital, población, idiomas, monedas, fronteras, etc.
- **Gráficos Comparativos**: Visualización bar-chart contextual que compara la población y área del país actual **vs el máximo de su región**.

### Motor de Similitud
Algoritmo personalizado que sugiere 3 países similares basándose en:
1.  **Región** (Peso alto).
2.  **Subregión** (Peso medio).
3.  **Población** (Diferencia normalizada en escala logarítmica).
4.  **Área** (Diferencia normalizada en escala logarítmica).
5.  **Idiomas Compartidos** (Bonus extra).

### Favoritos
- Persistencia de países favoritos utilizando **LocalStorage**.
- Acceso rápido a tus países guardados.

### Modo Oscuro (Dark Mode)
- Tema visual completo claro/oscuro que respeta la preferencia del sistema y permite cambio manual.
- Sin "flashes" de estilo al cargar.

## Decisiones Técnicas
1.  **Cache en Memoria**: `CountriesService` cachea la respuesta de la API usando `shareReplay(1)` para minimizar las peticiones de red, ya que los datos de países cambian raramente.
2.  **Cálculo Bajo Demanda**: La similitud se calcula solo al entrar al detalle de un país para mantener la carga inicial rápida.
3.  **Componentes Standalone**: Adopción total de la API moderna de Angular para reducir el "boilerplate".
4.  **Normalización Logarítmica**: Se usó escala logarítmica para comparar Población y Área debido a las diferencias masivas de magnitud (ej: China vs Vaticano).

## Rendimiento
- **Client-Side**: El dataset completo (~250 items) se maneja en el cliente, permitiendo filtrado instantáneo.
- **Optimización de Imágenes**: Carga diferida (lazy loading) de banderas.
- **Bundle**: Componentes "Tree-shakable" para un tamaño final optimizado.

## Instalación y Ejecución

### Prerrequisitos
- Node.js (v18+ recomendado)
- npm

### Pasos
1.  Clonar el repositorio.
2.  Instalar dependencias:
    ```bash
    npm install
    ```
3.  Levantar el servidor de desarrollo:
    ```bash
    npm start
    # O alternativamente: ng serve
    ```
4.  Abrir en el navegador: `http://localhost:4200/`

## Despliegue
La aplicación está configurada para desplegarse en **Firebase Hosting**.

1.  Instalar Firebase CLI: `npm install -g firebase-tools`
2.  Login: `firebase login`
3.  Construir (Build): `ng build`
4.  Desplegar: `firebase deploy`

## Accesibilidad
- **HTML Semántico**: Uso correcto de `<main>`, `<header>`, `<h1>`.
- **Foco**: Elementos interactivos nativos para soporte de teclado.
- **Textos Alt**: Descripciones para las imágenes de banderas.

---
## Uso de IA
Este proyecto utilizó inteligencia artificial como herramienta de apoyo y aceleración. A continuación se detalla su uso:

**Apoyo e Ideación**: Se utilizó IA para el *scaffolding* inicial de componentes (estructura de archivos), la generación de datos simulados para tests rápidos, y la redacción base de la lógica heurística para el motor de similitud (comparar poblaciones/regiones).
- **Sugerencias vs. Reescritura**: 
    -*Aceptado*: La estructura modular de carpetas (`features/`, `core/`) y la implementación base del servicio HTTP.
    -*Reescrito*: La lógica de pesos del algoritmo de similitud fue ajustada manualmente ya que la propuesta inicial de la IA penalizaba demasiado a países pequeños. También se reescribieron las traducciones al español de la interfaz para asegurar un tono natural (ej: "Misma región" vs "Región idéntica").
-   **Riesgos y Mitigación**:
    -   *Seguridad*: La IA sugirió comandos de `npm audit fix` que intentaron instalar versiones incompatibles/inexistentes de Angular. **Mitigación**: Se revirtieron los cambios automáticos y se priorizó la estabilidad manual. Se implementó CSP manualmente.
    -   *Alucinación*: En ocasiones la IA inventó propiedades en tipos de TypeScript no existentes. **Mitigación**: Verificación constante contra los archivos de definición (`country.model.ts`).
-   **Resumen de Prompts**: Se utilizaron prompts de rol ("Actúa como un Desarrollador Senior Angular"), enfocados en tareas atómicas ("Traduce solo los `placeholder`", "Genera un servicio para...") y con restricciones claras ("No uses librerías de terceros para UI").
-   **Lecciones y Mejoras**: La IA es excelente para eliminar el trabajo repetitivo (boilerplate, traducciones), pero requiere supervisión crítica en decisiones de arquitectura y seguridad. Para el futuro, se podría automatizar la generación de tests unitarios más robustos usando estos mismos prompts.


