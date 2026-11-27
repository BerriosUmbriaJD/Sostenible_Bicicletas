import {
  EngineeringActivity,
  FinancingMix,
  ProjectPhase,
  ProposalMetadata,
  SimulationParams,
  Station,
} from '../types/proposal';

export const HERO_IMAGE_PATH =
  '/src/assets/images/hero_lapuerta_mobility_1795789035648.jpg';
export const STATION_IMAGE_PATH =
  '/src/assets/images/station_industrial_design_1795789035506.jpg';
export const BIKE_IMAGE_PATH =
  '/src/assets/images/andean_commuter_bike_1795789035853.jpg';

export const INITIAL_STATIONS: Station[] = [
  {
    id: 'est-01',
    code: 'EST-01',
    name: 'Plaza Bolívar de La Puerta',
    sector: 'Casco Histórico Central',
    phase: 'corto',
    elevationM: 1755,
    slopePercent: 2.1,
    x: 470,
    y: 235,
    docks: 14,
    initialBikes: 10,
    eAssistRatio: 40,
    transitHub: true,
    solarAutonomyHours: 72,
    demandWeight: 1.35,
    notes:
      'Nodo principal de atracción cívica y turística. Anclajes electromagnéticos con pérgola solar integrada al mobiliario patrimonial.',
  },
  {
    id: 'est-02',
    code: 'EST-02',
    name: 'Iglesia San Pablo y Paseo Artesanal',
    sector: 'Casco Histórico Norte',
    phase: 'corto',
    elevationM: 1748,
    slopePercent: 2.8,
    x: 575,
    y: 185,
    docks: 12,
    initialBikes: 8,
    eAssistRatio: 45,
    transitHub: false,
    solarAutonomyHours: 72,
    demandWeight: 1.15,
    notes:
      'Conecta el eje peatonal comercial y artesanal. Prioriza pacificación del tránsito vehicular en horarios diurnos.',
  },
  {
    id: 'est-03',
    code: 'EST-03',
    name: 'Avenida Bolívar — Mercado Municipal',
    sector: 'Corredor Comercial',
    phase: 'corto',
    elevationM: 1732,
    slopePercent: 3.6,
    x: 365,
    y: 265,
    docks: 12,
    initialBikes: 8,
    eAssistRatio: 50,
    transitHub: true,
    solarAutonomyHours: 64,
    demandWeight: 1.3,
    notes:
      'Alta rotación matutina para compras locales (< 2,5 km). Bicicletas equipadas con parrilla frontal de carga de hasta 12 kg.',
  },
  {
    id: 'est-04',
    code: 'EST-04',
    name: 'Parque La Lagunita',
    sector: 'Sector Turístico Norte',
    phase: 'corto',
    elevationM: 1785,
    slopePercent: 5.4,
    x: 685,
    y: 140,
    docks: 10,
    initialBikes: 6,
    eAssistRatio: 65,
    transitHub: false,
    solarAutonomyHours: 72,
    demandWeight: 1.05,
    notes:
      'Pendiente ascendente moderada. Requiere mayor proporción de asistencia eléctrica (250 W) o transmisión de 7 velocidades.',
  },
  {
    id: 'est-05',
    code: 'EST-05',
    name: 'Terminal Corto y Parada Valera',
    sector: 'Nodo Intermodal Sur',
    phase: 'corto',
    elevationM: 1710,
    slopePercent: 4.1,
    x: 245,
    y: 325,
    docks: 16,
    initialBikes: 11,
    eAssistRatio: 55,
    transitHub: true,
    solarAutonomyHours: 72,
    demandWeight: 1.45,
    notes:
      'Articulación directa con el transporte público hacia Valera. Funciona como estación de transferencia de última milla.',
  },
  {
    id: 'est-06',
    code: 'EST-06',
    name: 'Ambulatorio y Complejo Educativo',
    sector: 'Servicios Públicos',
    phase: 'corto',
    elevationM: 1740,
    slopePercent: 3.0,
    x: 410,
    y: 145,
    docks: 10,
    initialBikes: 7,
    eAssistRatio: 40,
    transitHub: false,
    solarAutonomyHours: 64,
    demandWeight: 1.1,
    notes:
      'Atiende desplazamientos diarios de estudiantes, docentes y personal sanitario dentro del perímetro urbano.',
  },
  {
    id: 'est-07',
    code: 'EST-07',
    name: 'Mirador Los Cerrillos',
    sector: 'Zona Alta Panorámica',
    phase: 'corto',
    elevationM: 1835,
    slopePercent: 7.2,
    x: 780,
    y: 95,
    docks: 10,
    initialBikes: 5,
    eAssistRatio: 80,
    transitHub: false,
    solarAutonomyHours: 80,
    demandWeight: 0.9,
    notes:
      'Cota más alta de la red inicial (+80 m sobre la Plaza Bolívar). Obligatorio el uso de flota E-Assist y frenos de disco mecánicos.',
  },
  {
    id: 'est-08',
    code: 'EST-08',
    name: 'Sector Guadalupe — Corredor Posadas',
    sector: 'Acceso Sur Hotelero',
    phase: 'corto',
    elevationM: 1695,
    slopePercent: 4.8,
    x: 165,
    y: 380,
    docks: 12,
    initialBikes: 7,
    eAssistRatio: 60,
    transitHub: true,
    solarAutonomyHours: 72,
    demandWeight: 1.0,
    notes:
      'Conecta posadas turísticas y residencias del acceso sur con el casco central sin necesidad de vehículo particular.',
  },
  {
    id: 'est-09',
    code: 'EST-09',
    name: 'Mendoza Fría — Puente Principal',
    sector: 'Expansión Valle Medio',
    phase: 'mediano',
    elevationM: 1380,
    slopePercent: 6.5,
    x: 110,
    y: 445,
    docks: 12,
    initialBikes: 7,
    eAssistRatio: 85,
    transitHub: true,
    solarAutonomyHours: 72,
    demandWeight: 1.1,
    notes:
      'Estación de mediano plazo en la vía hacia Valera. Integración directa con líneas de transporte suburbano.',
  },
  {
    id: 'est-10',
    code: 'EST-10',
    name: 'Sector La Beatriz — Acceso Valera',
    sector: 'Expansión Urbana Valera',
    phase: 'mediano',
    elevationM: 610,
    slopePercent: 3.4,
    x: 55,
    y: 490,
    docks: 16,
    initialBikes: 10,
    eAssistRatio: 70,
    transitHub: true,
    solarAutonomyHours: 72,
    demandWeight: 1.4,
    notes:
      'Nodo interurbano de mediano plazo en Valera para consolidar el corredor metropolitano sostenible.',
  },
];

export const PROJECT_PHASES: ProjectPhase[] = [
  {
    id: 1,
    code: 'Fase 01',
    title: 'Investigación y Planificación',
    durationWeeks: 6,
    timeframe: 'Semanas 1 a 6',
    summary:
      'Diagnóstico integral de movilidad en el casco histórico de La Puerta y su articulación hacia Valera, validando topografía, demanda y diseño digital.',
    tasks: [
      'Aforo y análisis del flujo vehicular y peatonal en el centro histórico y Avenida Bolívar.',
      'Levantamiento altimétrico para ubicar las 8 estaciones óptimas de corto plazo (< 5 km entre nodos).',
      'Diseño de arquitectura, experiencia de usuario y prototipo funcional de la aplicación móvil.',
      'Elaboración del plan de comunicación comunitaria, educación vial y difusión turística.',
    ],
    deliverables: [
      'Matriz Origen-Destino y estudio de pendientes topográficas.',
      'Planos de implantación urbana de 8 estaciones estratégicas.',
      'Prototipo interactivo de app móvil y protocolo IoT.',
    ],
    disciplineLead: 'Ing. Industrial + Ing. en Computación',
  },
  {
    id: 2,
    code: 'Fase 02',
    title: 'Adquisición de Bicicletas y Estaciones',
    durationWeeks: 8,
    timeframe: 'Semanas 7 a 14',
    summary:
      'Especificación técnica, licitación y procura de flota adaptada al relieve andino junto con estaciones modulares de anclaje electromagnético.',
    tasks: [
      'Evaluación y selección de proveedores de bicicletas robustas (7 velocidades y asistencia eléctrica) y estaciones seguras.',
      'Verificación de requisitos de seguridad: frenos de disco, iluminación LED autónoma, cubrecadenas y panel publicitario.',
      'Adquisición de tótems solares, módulos de anclaje electromagnético, repuestos críticos y herramental de taller.',
    ],
    deliverables: [
      'Pliego de especificaciones técnicas y cuadros comparativos de proveedores.',
      'Recepción certificada de flota piloto (mínimo 62 bicicletas y 96 anclajes).',
    ],
    disciplineLead: 'Ing. Industrial y Gestión de Procura',
  },
  {
    id: 3,
    code: 'Fase 03',
    title: 'Instalación y Puesta en Marcha',
    durationWeeks: 6,
    timeframe: 'Semanas 15 a 20',
    summary:
      'Obra civil liviana sin excavación profunda, montaje de estaciones, integración con paradas de transporte público y capacitación operativa.',
    tasks: [
      'Instalación física, anclaje mecánico al pavimento y calibración eléctrica/solar de las 8 estaciones.',
      'Capacitación técnica del personal encargado del mantenimiento preventivo, correctivo y rebalanceo de flota.',
      'Pruebas de estrés de software (desbloqueo QR y telemetría) y lanzamiento oficial del servicio.',
    ],
    deliverables: [
      'Manual de mantenimiento preventivo y correctivo del sistema.',
      'Protocolo de operación y acta de puesta en marcha oficial.',
    ],
    disciplineLead: 'Equipo Técnico, Ing. Industrial y Computación',
  },
  {
    id: 4,
    code: 'Fase 04',
    title: 'Monitoreo y Evaluación',
    durationWeeks: 12,
    timeframe: 'Semanas 21 a 32 (Continuo)',
    summary:
      'Medición cuantitativa de desempeño operacional, impacto ambiental, congestión y satisfacción ciudadana para escalar al mediano plazo.',
    tasks: [
      'Recopilación continua de datos de telemetría: viajes/día, duración media, rotación por estación y demanda insatisfecha.',
      'Evaluación de efectividad en reducción de congestión en el casco central, disminución de CO2 y promoción de actividad física.',
      'Aplicación periódica de encuestas de satisfacción y seguridad vial a residentes, estudiantes y turistas.',
    ],
    deliverables: [
      'Tablero mensual de indicadores KPI y balance de emisiones evitadas.',
      'Informe técnico de factibilidad para ampliación hacia Mendoza Fría y Valera.',
    ],
    disciplineLead: 'Ing. Industrial (Analítica y Simulación)',
  },
];

export const ENGINEERING_ACTIVITIES: EngineeringActivity[] = [
  {
    id: 'act-design',
    discipline: 'Ingeniería Industrial',
    title: 'Diseño de Estaciones y Ergonomía Urbana',
    objective:
      'Concebir estaciones modulares seguras, resistentes a la intemperie andina y estéticamente integradas al patrimonio de La Puerta.',
    methodology:
      'Dimensionamiento de capacidad (10–16 anclajes electromagnéticos), cálculo de autonomía fotovoltaica, bolardos de protección peatonal y análisis de visibilidad.',
    tools: 'Modelado paramétrico, criterios de urbanismo humano y normativa de seguridad vial.',
    targetView: 'network',
  },
  {
    id: 'act-mobile',
    discipline: 'Ingeniería en Computación',
    title: 'Desarrollo de Aplicación Móvil y Plataforma IoT',
    objective:
      'Construir una aplicación intuitiva para consultar disponibilidad en tiempo real, desbloquear unidades vía QR y registrar métricas de viaje.',
    methodology:
      'Arquitectura cliente-servidor con validación criptográfica de anclajes BLE/MQTT, georreferenciación de estaciones y pasarela de tarifas integradas.',
    tools: 'React / TypeScript, API REST + WebSockets, protocolo MQTT-TLS para tótems.',
    targetView: 'mobile',
  },
  {
    id: 'act-analytics',
    discipline: 'Ingeniería Industrial',
    title: 'Análisis de Datos e Impacto Sostenible',
    objective:
      'Cuantificar el rendimiento del sistema en descongestión vial (< 5 km), abatimiento de CO2, gasto calórico y satisfacción de usuarios.',
    methodology:
      'Procesamiento de series horarias de uso, cálculo de factores de emisión evitada (0,192 kg CO2/km) e índices de rotación por nodo.',
    tools: 'Indicadores KPI, análisis estadístico de encuestas y balance energético.',
    targetView: 'simulator',
  },
  {
    id: 'act-sim',
    discipline: 'Ingeniería de Sistemas / Industrial',
    title: 'Simulación Dinámica del Sistema',
    objective:
      'Modelar el flujo estocástico de bicicletas entre estaciones a distintas cotas altimétricas y evaluar políticas de rebalanceo.',
    methodology:
      'Simulación discreta por franjas horarias (06:00–21:00) evaluando saturación de puertos, escasez en zonas altas y efecto de flota E-Assist.',
    tools: 'Motor de simulación interactivo con escenarios laboral, turístico y lluvioso.',
    targetView: 'simulator',
  },
];

export const DEFAULT_METADATA: ProposalMetadata = {
  projectName: 'Sistema de Bicicletas Compartidas "La Puerta Sostenible"',
  institution: 'Facultad de Ingeniería — Núcleo Trujillo / Valera',
  faculty: 'Escuelas de Ingeniería Industrial e Ingeniería en Computación',
  authors: 'Equipo Estudiantil de Ingeniería y Movilidad Sostenible',
  advisor: 'Cátedra de Planificación Urbana y Sistemas Sostenibles',
  city: 'La Puerta — Corredor Valera, Estado Trujillo',
  submissionDate: 'Noviembre de 2026',
  version: 'Propuesta Técnica Formal',
};

export const DEFAULT_FINANCING: FinancingMix = {
  governmentalPct: 40,
  privateSponsorsPct: 25,
  ngoCrowdfundingPct: 15,
  onBikeAdvertisingPct: 20,
};

export const DEFAULT_SIMULATION_PARAMS: SimulationParams = {
  fleetSize: 64,
  eAssistFleetPct: 55,
  rebalanceIntervalHours: 4,
  slopePenaltyFactor: 1.25,
  transitIntegrationBonusPct: 22,
  scenario: 'laboral',
};

export const UNIT_COSTS_USD = {
  mechanicalBike7Speed: 420,
  eAssistBike: 980,
  electromagneticDock: 620,
  solarTotemPerStation: 2450,
  civilInstallPerStation: 1350,
  softwareAndIotSetup: 6800,
  annualOpexPerBike: 145,
};
