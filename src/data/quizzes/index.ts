import { CourseQuiz } from '../../types/quiz';
import { PYTHON_QUIZZES } from './pythonQuizzes';
import { SQL_QUIZZES } from './sqlQuizzes';
import { JAVASCRIPT_QUIZZES } from './javascriptQuizzes';
import { TYPESCRIPT_QUIZZES } from './typescriptQuizzes';
import { DSA_QUIZZES } from './dsaQuizzes';
import { REACT_QUIZZES } from './reactQuizzes';
import { NODEJS_QUIZZES } from './nodejsQuizzes';
import { JAVA_QUIZZES } from './javaQuizzes';
import { HTML_QUIZZES } from './htmlQuizzes';
import { CSS_QUIZZES } from './cssQuizzes';
import { PYTHON_DS_QUIZZES } from './pythonDsQuizzes';
import { CPP_QUIZZES } from './cppQuizzes';

export const ALL_QUIZZES: CourseQuiz[] = [
  ...PYTHON_QUIZZES,
  ...SQL_QUIZZES,
  ...JAVASCRIPT_QUIZZES,
  ...TYPESCRIPT_QUIZZES,
  ...DSA_QUIZZES,
  ...REACT_QUIZZES,
  ...NODEJS_QUIZZES,
  ...JAVA_QUIZZES,
  ...HTML_QUIZZES,
  ...CSS_QUIZZES,
  ...PYTHON_DS_QUIZZES,
  ...CPP_QUIZZES,
];

export function getQuizzesForTrack(trackId: string): CourseQuiz[] {
  const cleanId = trackId.toLowerCase();
  return ALL_QUIZZES.filter(q => q.trackId.toLowerCase() === cleanId);
}

export function getQuizById(quizId: string): CourseQuiz | undefined {
  return ALL_QUIZZES.find(q => q.id === quizId);
}

export function getFinalExamForTrack(trackId: string): CourseQuiz | undefined {
  const cleanId = trackId.toLowerCase();
  return ALL_QUIZZES.find(q => q.trackId.toLowerCase() === cleanId && q.kind === 'final_exam');
}

export function getModuleCheckpointQuiz(trackId: string, moduleCategory: string): CourseQuiz | undefined {
  const cleanId = trackId.toLowerCase();
  return ALL_QUIZZES.find(q => {
    if (q.trackId.toLowerCase() !== cleanId || q.kind !== 'module_checkpoint') return false;
    if (q.moduleCategory && q.moduleCategory.toLowerCase() === moduleCategory.toLowerCase()) return true;
    const qModMatch = q.moduleCategory?.match(/Module\s*(\d+)/i);
    const catModMatch = moduleCategory.match(/Module\s*(\d+)/i);
    if (qModMatch && catModMatch && qModMatch[1] === catModMatch[1]) return true;
    return false;
  });
}
