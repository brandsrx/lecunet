interface QuestionAnswer {
  questionIndex: number;
  answer: string;
}

interface CrosswordAnswer {
  position: number;
  answer: string;
  clue: string;
}

interface ExamAnswers {
  questions: QuestionAnswer[];
  crossword: CrosswordAnswer[];
  wordSearch: string[];
}

export const examAnswers: ExamAnswers = {
  questions: [
    { questionIndex: 0, answer: "La desigualdad social y económica" },
    { questionIndex: 1, answer: "Democracia" },
    { questionIndex: 2, answer: "Falso" },
    { questionIndex: 3, answer: "La globalización es el proceso de interconexión mundial que permite la transferencia de información, bienes y servicios a nivel global. Ventaja: acceso a mercados globales. Desventaja: depende del país." },
  ],
  crossword: [
    { position: 1, answer: "REVOLUCION", clue: "Cambio profundo en la estructura política o social" },
    { position: 2, answer: "DEMOCRACIA", clue: "Sistema donde el pueblo tiene el poder" },
    { position: 3, answer: "CULTURA", clue: "Conjunto de costumbres y tradiciones de una sociedad" },
    { position: 4, answer: "GLOBALIZACION", clue: "Proceso de interconexión mundial" },
  ],
  wordSearch: [
    "HISTORIA",
    "SOCIEDAD",
    "ECONOMIA",
    "POLITICA",
    "CULTURA",
    "GEOGRAFIA",
    "ESTADO",
    "CIUDADANIA",
  ],
};

export function getAnswerForQuestion(
  answers: ExamAnswers,
  questionIndex: number
): string | undefined {
  const found = answers.questions.find((a) => a.questionIndex === questionIndex);
  return found?.answer;
}

export function getCrosswordAnswers(answers: ExamAnswers): CrosswordAnswer[] {
  return answers.crossword;
}

export function getWordSearchAnswers(answers: ExamAnswers): string[] {
  return answers.wordSearch;
}