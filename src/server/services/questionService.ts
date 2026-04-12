import { QUESTIONS } from '../../shared/questions.js';
import { Question, Difficulty } from '../../shared/types.js';

export class QuestionService {
  private static dynamicQuestions: Question[] = [];

  async fetchExternalQuestions(): Promise<void> {
    try {
      const response = await fetch('https://opentdb.com/api.php?amount=49&category=9&difficulty=medium&type=multiple');
      const data = await response.json();
      
      if (data.results) {
        QuestionService.dynamicQuestions = data.results.map((q: any, index: number) => {
          // OpenTDB gives correct_answer and incorrect_answers separately
          // We need to shuffle them
          const options = [...q.incorrect_answers];
          const correctIndex = Math.floor(Math.random() * (options.length + 1));
          options.splice(correctIndex, 0, q.correct_answer);

          return {
            id: `ext-${index}`,
            text: this.decodeHtml(q.question),
            options: options.map(opt => this.decodeHtml(opt)),
            correctIndex,
            category: q.category,
          };
        });
        console.log(`Fetched ${QuestionService.dynamicQuestions.length} questions from OpenTDB`);
      }
    } catch (error) {
      console.error('Failed to fetch external questions:', error);
    }
  }

  private decodeHtml(html: string): string {
    return html
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&rsquo;/g, "'")
      .replace(/&lsquo;/g, "'");
  }

  getRandomQuestion(excludeIds: string[], difficulty: Difficulty): Question {
    const pool = QuestionService.dynamicQuestions.length > 0 ? QuestionService.dynamicQuestions : QUESTIONS;
    const availableQuestions = pool.filter(q => !excludeIds.includes(q.id));
    
    if (availableQuestions.length === 0) {
      return pool[Math.floor(Math.random() * pool.length)];
    }

    const randomIndex = Math.floor(Math.random() * availableQuestions.length);
    return availableQuestions[randomIndex];
  }

  getQuestionById(id: string): Question | null {
    const pool = QuestionService.dynamicQuestions.length > 0 ? QuestionService.dynamicQuestions : QUESTIONS;
    return pool.find(q => q.id === id) || null;
  }

  validateAnswer(questionId: string, answerIndex: number): boolean {
    const question = this.getQuestionById(questionId);
    return question ? question.correctIndex === answerIndex : false;
  }
}
