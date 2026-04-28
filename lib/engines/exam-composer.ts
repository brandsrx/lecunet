// ─── Exam Composer ───────────────────────────────────────────────────────────
// Orchestrates exam generation. Currently uses static question banks to
// simulate AI-generated content. Replace the banks with real AI calls later.
// The engine logic (crossword, word search) is real algorithmic code.

import type {
  ExamData,
  ExamSection,
  MultipleChoiceSection,
  TrueFalseSection,
  ShortAnswerSection,
  CrosswordSection,
  WordSearchSection,
} from "@/lib/exam-types";
import { generateWordSearch } from "./word-search";
import { generateCrossword } from "./crossword";

// ─── Config ──────────────────────────────────────────────────────────────────

export interface ExamConfig {
  subject: string;
  topic: string;
  grade: string;
  teacher: string;
  institution: string;
  /** Which section types to include */
  sectionTypes: Array<"multiple_choice" | "true_false" | "short_answer" | "crossword" | "word_search">;
  /** Number of questions per section (for question-based types) */
  questionsPerSection: number;
}

// ─── Static Question Banks (Simulated AI) ────────────────────────────────────
// These represent what an IA would generate. Replace with API calls in the future.

interface QuestionBank {
  multipleChoice: Array<{ question: string; options: string[]; answer: string }>;
  trueFalse: Array<{ question: string; answer: boolean }>;
  shortAnswer: Array<{ question: string; answer: string }>;
  crosswordClues: Array<{ word: string; clue: string }>;
  wordSearchWords: string[];
}

const QUESTION_BANKS: Record<string, QuestionBank> = {
  biología: {
    multipleChoice: [
      { question: "¿Cuál es la unidad estructural y funcional básica de todos los seres vivos?", options: ["La célula", "El órgano", "El tejido", "El organismo"], answer: "La célula" },
      { question: "¿Qué organelo celular es responsable de la síntesis de proteínas?", options: ["Mitocondria", "Ribosoma", "Núcleo", "Aparato de Golgi"], answer: "Ribosoma" },
      { question: "¿En qué parte de la célula se lleva a cabo la fotosíntesis?", options: ["Mitocondria", "Núcleo", "Cloroplasto", "Vacuola"], answer: "Cloroplasto" },
      { question: "¿Cuál es la función principal de la membrana plasmática?", options: ["Producir energía", "Regular el paso de sustancias", "Almacenar material genético", "Sintetizar lípidos"], answer: "Regular el paso de sustancias" },
      { question: "¿Qué tipo de célula NO posee núcleo definido?", options: ["Célula animal", "Célula vegetal", "Célula procariota", "Célula eucariota"], answer: "Célula procariota" },
      { question: "¿Qué molécula transporta la información genética?", options: ["ARN", "ADN", "ATP", "Proteína"], answer: "ADN" },
      { question: "¿Cuál es el proceso por el cual una célula se divide en dos células hijas idénticas?", options: ["Meiosis", "Mitosis", "Fotosíntesis", "Respiración celular"], answer: "Mitosis" },
      { question: "¿Qué tipo de reproducción genera diversidad genética?", options: ["Asexual", "Sexual", "Binaria", "Gemación"], answer: "Sexual" },
    ],
    trueFalse: [
      { question: "La mitocondria es el organelo encargado de producir ATP en la célula.", answer: true },
      { question: "Las células procariotas poseen membrana nuclear bien definida.", answer: false },
      { question: "El ADN se encuentra principalmente en el núcleo de las células eucariotas.", answer: true },
      { question: "Las vacuolas son exclusivas de las células animales.", answer: false },
      { question: "La pared celular está presente en las células vegetales y bacterianas.", answer: true },
      { question: "La fotosíntesis ocurre en las mitocondrias de las células vegetales.", answer: false },
      { question: "Los ribosomas están presentes tanto en células procariotas como eucariotas.", answer: true },
      { question: "El aparato de Golgi participa en la modificación y empaque de proteínas.", answer: true },
    ],
    shortAnswer: [
      { question: "Explica la diferencia estructural principal entre una célula procariota y una célula eucariota.", answer: "La célula procariota carece de núcleo definido y de organelos membranosos; su material genético se encuentra libre en el citoplasma. La célula eucariota tiene núcleo verdadero con envoltura nuclear y organelos especializados." },
      { question: "¿Por qué se considera a la mitocondria como la 'central energética' de la célula?", answer: "Porque en la mitocondria se lleva a cabo la respiración celular aeróbica, proceso que transforma nutrientes en ATP, la principal molécula de energía utilizable por la célula." },
      { question: "Describe dos funciones del aparato de Golgi.", answer: "El aparato de Golgi modifica, empaca y clasifica las proteínas recibidas del retículo endoplásmico. Luego las dirige hacia su destino final: secreción al exterior, incorporación a la membrana o depósito en lisosomas." },
      { question: "¿Qué es la ósmosis y dónde ocurre en la célula?", answer: "La ósmosis es el movimiento de agua a través de una membrana semipermeable, desde una zona de menor concentración de soluto hacia una de mayor concentración. Ocurre a través de la membrana plasmática." },
    ],
    crosswordClues: [
      { word: "CELULA", clue: "Unidad básica de los seres vivos" },
      { word: "NUCLEO", clue: "Contiene el material genético" },
      { word: "MITOCONDRIA", clue: "Central energética celular" },
      { word: "RIBOSOMA", clue: "Sintetiza proteínas" },
      { word: "CROMOSOMA", clue: "Estructura de ADN compactado" },
      { word: "CITOPLASMA", clue: "Medio interno de la célula" },
      { word: "MEMBRANA", clue: "Barrera que regula el paso de sustancias" },
    ],
    wordSearchWords: ["CELULA", "NUCLEO", "ADN", "MITOCONDRIA", "RIBOSOMA", "MEMBRANA", "CROMOSOMA", "TEJIDO", "ORGANO", "VACUOLA"],
  },

  matemáticas: {
    multipleChoice: [
      { question: "¿Cuál es el resultado de 15 × 8?", options: ["110", "120", "130", "140"], answer: "120" },
      { question: "¿Cuánto es 2³?", options: ["6", "8", "9", "16"], answer: "8" },
      { question: "¿Qué tipo de ángulo mide exactamente 90°?", options: ["Agudo", "Recto", "Obtuso", "Llano"], answer: "Recto" },
      { question: "¿Cuál es la fórmula del área de un triángulo?", options: ["b × h", "(b × h) / 2", "π × r²", "l × l"], answer: "(b × h) / 2" },
      { question: "¿Cuál es el MCD de 12 y 18?", options: ["2", "3", "6", "12"], answer: "6" },
      { question: "Si x + 5 = 12, ¿cuánto vale x?", options: ["5", "7", "12", "17"], answer: "7" },
      { question: "¿Qué fracción es equivalente a 0.5?", options: ["1/3", "1/2", "2/3", "3/4"], answer: "1/2" },
      { question: "¿Cuántos lados tiene un hexágono?", options: ["5", "6", "7", "8"], answer: "6" },
    ],
    trueFalse: [
      { question: "El número π (pi) es un número racional.", answer: false },
      { question: "Todo número primo mayor que 2 es impar.", answer: true },
      { question: "La raíz cuadrada de 144 es 12.", answer: true },
      { question: "Un cuadrado es un tipo especial de rectángulo.", answer: true },
      { question: "La suma de los ángulos internos de un triángulo es 180°.", answer: true },
      { question: "El cero es un número natural.", answer: false },
      { question: "5/0 es igual a 0.", answer: false },
      { question: "Todo número par es divisible entre 2.", answer: true },
    ],
    shortAnswer: [
      { question: "Explica la diferencia entre un número primo y un número compuesto.", answer: "Un número primo solo es divisible entre 1 y sí mismo (ej: 2, 3, 5, 7). Un número compuesto tiene más de dos divisores (ej: 4, 6, 8, 9)." },
      { question: "¿Qué es el teorema de Pitágoras y cuándo se aplica?", answer: "El teorema de Pitágoras establece que en un triángulo rectángulo, el cuadrado de la hipotenusa es igual a la suma de los cuadrados de los catetos (a² + b² = c²). Se aplica solo en triángulos rectángulos." },
      { question: "Define qué es una ecuación lineal.", answer: "Una ecuación lineal es una ecuación de primer grado donde la variable tiene exponente 1. Su forma general es ax + b = 0 y su gráfica es una línea recta." },
      { question: "¿Qué diferencia hay entre perímetro y área?", answer: "El perímetro es la medida del contorno de una figura (se mide en unidades lineales). El área es la medida de la superficie interior de la figura (se mide en unidades cuadradas)." },
    ],
    crosswordClues: [
      { word: "TRIANGULO", clue: "Polígono de tres lados" },
      { word: "CIRCULO", clue: "Figura con todos los puntos a igual distancia del centro" },
      { word: "FRACCION", clue: "Representación de partes de un entero" },
      { word: "ECUACION", clue: "Igualdad con una incógnita" },
      { word: "ANGULO", clue: "Espacio entre dos rectas que se cortan" },
      { word: "PRIMO", clue: "Número divisible solo entre 1 y sí mismo" },
    ],
    wordSearchWords: ["TRIANGULO", "CIRCULO", "FRACCION", "ECUACION", "ANGULO", "PRIMO", "AREA", "RECTA", "SUMA", "RAIZ"],
  },

  historia: {
    multipleChoice: [
      { question: "¿En qué año llegó Cristóbal Colón a América?", options: ["1490", "1492", "1498", "1500"], answer: "1492" },
      { question: "¿Quién fue el último emperador inca?", options: ["Pachacútec", "Huayna Cápac", "Atahualpa", "Manco Inca"], answer: "Atahualpa" },
      { question: "¿En qué siglo se produjo la Revolución Francesa?", options: ["Siglo XVI", "Siglo XVII", "Siglo XVIII", "Siglo XIX"], answer: "Siglo XVIII" },
      { question: "¿Cuál fue la primera civilización de Mesopotamia?", options: ["Babilonia", "Asiria", "Sumeria", "Persia"], answer: "Sumeria" },
      { question: "¿Quién escribió 'El Quijote'?", options: ["Lope de Vega", "García Márquez", "Cervantes", "Neruda"], answer: "Cervantes" },
      { question: "¿En qué año cayó el Muro de Berlín?", options: ["1985", "1987", "1989", "1991"], answer: "1989" },
      { question: "¿Qué civilización construyó Machu Picchu?", options: ["Azteca", "Maya", "Inca", "Mochica"], answer: "Inca" },
      { question: "¿Cuándo comenzó la Primera Guerra Mundial?", options: ["1912", "1914", "1916", "1918"], answer: "1914" },
    ],
    trueFalse: [
      { question: "La Revolución Industrial comenzó en Inglaterra.", answer: true },
      { question: "Simón Bolívar fue el libertador de México.", answer: false },
      { question: "Las pirámides de Egipto fueron construidas como tumbas para los faraones.", answer: true },
      { question: "La Segunda Guerra Mundial terminó en 1945.", answer: true },
      { question: "El Imperio Romano cayó en el año 476 d.C.", answer: true },
      { question: "La imprenta fue inventada por Leonardo da Vinci.", answer: false },
      { question: "Napoleón Bonaparte fue emperador de Francia.", answer: true },
      { question: "La Revolución Rusa ocurrió en 1917.", answer: true },
    ],
    shortAnswer: [
      { question: "Explica las principales causas de la Revolución Francesa.", answer: "Las principales causas fueron: la desigualdad social del sistema de estamentos, la crisis económica y fiscal de Francia, la influencia de las ideas ilustradas sobre libertad e igualdad, y el descontento popular por los privilegios de la nobleza y el clero." },
      { question: "¿Qué fue la Ruta de la Seda y por qué fue importante?", answer: "La Ruta de la Seda fue una red de rutas comerciales que conectaba el este de Asia con Europa. Fue importante porque facilitó el intercambio de bienes, ideas, religiones, tecnología y cultura entre civilizaciones durante siglos." },
      { question: "Describe el impacto de la colonización española en América.", answer: "La colonización trajo cambios demográficos devastadores por enfermedades, la imposición del idioma y religión, la explotación de recursos mineros, la creación de sistemas de trabajo forzado, y una profunda mezcla cultural que definió la identidad latinoamericana." },
      { question: "¿Qué significó la caída del Muro de Berlín para Europa?", answer: "Simbolizó el fin de la Guerra Fría, la reunificación de Alemania, el colapso del bloque soviético en Europa del Este, y el inicio de una nueva era política con la transición de países comunistas hacia la democracia y la economía de mercado." },
    ],
    crosswordClues: [
      { word: "COLON", clue: "Navegante que llegó a América en 1492" },
      { word: "REVOLUCION", clue: "Cambio social profundo y radical" },
      { word: "IMPERIO", clue: "Territorio gobernado por un emperador" },
      { word: "DEMOCRACIA", clue: "Gobierno del pueblo" },
      { word: "COLONIA", clue: "Territorio dominado por otra nación" },
      { word: "GUERRA", clue: "Conflicto armado entre naciones" },
    ],
    wordSearchWords: ["COLON", "IMPERIO", "GUERRA", "DEMOCRACIA", "COLONIA", "FARAON", "INCA", "AZTECA", "EUROPA", "AMERICA"],
  },
};

// Default bank for any unrecognized subject
const DEFAULT_BANK: QuestionBank = QUESTION_BANKS["biología"];

// ─── Composer ────────────────────────────────────────────────────────────────

function getBank(subject: string): QuestionBank {
  const key = subject.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (const [k, v] of Object.entries(QUESTION_BANKS)) {
    const normalized = k.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (normalized === key || key.includes(normalized) || normalized.includes(key)) {
      return v;
    }
  }
  return DEFAULT_BANK;
}

function today(): string {
  const d = new Date();
  const months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  return `${d.getDate()} de ${months[d.getMonth()]}, ${d.getFullYear()}`;
}

/**
 * Composes a complete exam from the given configuration.
 * Currently uses static question banks — replace with AI calls later.
 */
export function composeExam(config: ExamConfig): ExamData {
  const bank = getBank(config.subject);
  const sections: ExamSection[] = [];
  const n = config.questionsPerSection;

  for (const type of config.sectionTypes) {
    switch (type) {
      case "multiple_choice": {
        const qs = bank.multipleChoice.slice(0, n);
        sections.push({
          type: "multiple_choice",
          title: "Sección — Selección Múltiple",
          instructions: `Elige la opción que mejor responde cada pregunta. (${Math.floor(40 / qs.length)} pts c/u)`,
          questions: qs,
        } satisfies MultipleChoiceSection);
        break;
      }
      case "true_false": {
        const qs = bank.trueFalse.slice(0, n);
        sections.push({
          type: "true_false",
          title: "Sección — Verdadero o Falso",
          instructions: "Escribe V si la afirmación es verdadera o F si es falsa. (2 pts c/u)",
          questions: qs,
        } satisfies TrueFalseSection);
        break;
      }
      case "short_answer": {
        const qs = bank.shortAnswer.slice(0, Math.min(n, 3));
        sections.push({
          type: "short_answer",
          title: "Sección — Respuesta Corta",
          instructions: "Responde brevemente cada pregunta con 1-3 oraciones. (10 pts c/u)",
          questions: qs,
        } satisfies ShortAnswerSection);
        break;
      }
      case "crossword": {
        const clues = bank.crosswordClues.slice(0, Math.min(n, 7));
        const result = generateCrossword(clues);
        sections.push({
          type: "crossword",
          title: "Sección — Crucigrama",
          grid: result.grid,
          words: result.words,
          placements: result.placements.map((p) => ({
            word: p.word,
            row: p.row,
            col: p.col,
            direction: p.direction,
            number: p.number,
          })),
        } satisfies CrosswordSection);
        break;
      }
      case "word_search": {
        const words = bank.wordSearchWords.slice(0, Math.min(n, 10));
        const result = generateWordSearch(words);
        sections.push({
          type: "word_search",
          title: "Sección — Sopa de Letras",
          grid: result.grid,
          words: result.words,
        } satisfies WordSearchSection);
        break;
      }
    }
  }

  // Calculate total points
  let totalPoints = 0;
  for (const s of sections) {
    if (s.type === "multiple_choice" && "questions" in s) totalPoints += s.questions.length * Math.floor(40 / s.questions.length);
    if (s.type === "true_false" && "questions" in s) totalPoints += s.questions.length * 2;
    if (s.type === "short_answer" && "questions" in s) totalPoints += s.questions.length * 10;
    if (s.type === "crossword") totalPoints += 15;
    if (s.type === "word_search") totalPoints += 15;
  }

  return {
    title: `Examen de ${config.subject}`,
    subject: config.subject,
    grade: config.grade,
    date: today(),
    teacher: config.teacher,
    institution: config.institution,
    instructions: `Lee cada pregunta con atención antes de responder. Este examen cubre el tema: "${config.topic}". Asegúrate de completar todas las secciones. Escribe con letra legible y justifica tus respuestas cuando sea necesario.`,
    totalPoints,
    duration: "90 minutos",
    sections,
  };
}

/** Returns available subjects for the UI */
export function getAvailableSubjects(): string[] {
  return Object.keys(QUESTION_BANKS).map((k) => k.charAt(0).toUpperCase() + k.slice(1));
}

/** Returns section type labels in Spanish */
export const SECTION_TYPE_LABELS: Record<string, string> = {
  multiple_choice: "Selección Múltiple",
  true_false: "Verdadero o Falso",
  short_answer: "Respuesta Corta",
  crossword: "Crucigrama",
  word_search: "Sopa de Letras",
};
