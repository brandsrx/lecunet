// ─── Sample Exam Data ─────────────────────────────────────────────────────────
// This is the fake/demo exam used during development.
// Replace with your engine's JSON output when ready.

import type { ExamData } from "./exam-types";

export const sampleExam: ExamData = {
  title: "Examen de Biología Celular",
  subject: "Biología",
  grade: "10° Grado",
  date: "20 de Abril, 2026",
  teacher: "Prof. Ana Martínez",
  institution: "Instituto Lecunet",
  instructions:
    "Lee cada pregunta con atención antes de responder. Este examen cuenta con tres secciones. Asegúrate de completar todas las preguntas. Escribe con letra legible y justifica tus respuestas cuando sea necesario.",
  totalPoints: 100,
  duration: "90 minutos",
  sections: [
    {
      type: "multiple_choice",
      title: "Sección 1 — Selección Múltiple",
      instructions: "Elige la opción que mejor responde cada pregunta. (4 pts c/u)",
      questions: [
        {
          question: "¿Cuál es la unidad estructural y funcional básica de todos los seres vivos?",
          options: ["La célula", "El órgano", "El tejido", "El organismo"],
          answer: "La célula",
        },
        {
          question: "¿Qué organelo celular es responsable de la síntesis de proteínas?",
          options: ["Mitocondria", "Ribosoma", "Núcleo", "Aparato de Golgi"],
          answer: "Ribosoma",
        },
        {
          question: "¿En qué parte de la célula se lleva a cabo la fotosíntesis?",
          options: ["Mitocondria", "Núcleo", "Cloroplasto", "Vacuola"],
          answer: "Cloroplasto",
        },
        {
          question: "¿Cuál es la función principal de la membrana plasmática?",
          options: [
            "Producir energía",
            "Regular el paso de sustancias",
            "Almacenar material genético",
            "Sintetizar lípidos",
          ],
          answer: "Regular el paso de sustancias",
        },
        {
          question: "¿Qué tipo de célula NO posee núcleo definido?",
          options: ["Célula animal", "Célula vegetal", "Célula procariota", "Célula eucariota"],
          answer: "Célula procariota",
        },
      ],
    },
    {
      type: "true_false",
      title: "Sección 2 — Verdadero o Falso",
      instructions: "Escribe V si la afirmación es verdadera o F si es falsa. (2 pts c/u)",
      questions: [
        {
          question: "La mitocondria es el organelo encargado de producir ATP en la célula.",
          answer: true,
        },
        {
          question: "Las células procariotas poseen membrana nuclear bien definida.",
          answer: false,
        },
        {
          question: "El ADN se encuentra principalmente en el núcleo de las células eucariotas.",
          answer: true,
        },
        {
          question: "Las vacuolas son exclusivas de las células animales.",
          answer: false,
        },
        {
          question: "La pared celular está presente en las células vegetales y bacterianas.",
          answer: true,
        },
      ],
    },
    {
      type: "short_answer",
      title: "Sección 3 — Respuesta Corta",
      instructions: "Responde brevemente cada pregunta con 1-3 oraciones. (10 pts c/u)",
      questions: [
        {
          question:
            "Explica la diferencia estructural principal entre una célula procariota y una célula eucariota.",
          answer:
            "La célula procariota carece de núcleo definido y de organelos membranosos; su material genético se encuentra libre en el citoplasma. La célula eucariota tiene núcleo verdadero con envoltura nuclear y organelos especializados.",
        },
        {
          question:
            "¿Por qué se considera a la mitocondria como la 'central energética' de la célula?",
          answer:
            "Porque en la mitocondria se lleva a cabo la respiración celular aeróbica, proceso que transforma nutrientes en ATP —la principal molécula de energía utilizable por la célula—.",
        },
        {
          question:
            "Describe dos funciones del aparato de Golgi en el procesamiento y transporte de proteínas.",
          answer:
            "El aparato de Golgi modifica, empaca y clasifica las proteínas recibidas del retículo endoplásmico rugoso. Luego las dirige hacia su destino final: secreción al exterior, incorporación a la membrana o depósito en lisosomas.",
        },
      ],
    },
  ],
};
