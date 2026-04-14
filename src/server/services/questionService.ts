import { QUESTIONS } from '../../shared/questions.js';
import { Question, Difficulty } from '../../shared/types.js';

export class QuestionService {
  private static dynamicQuestions: Question[] = [];
  private static usedGlobalIds: Set<string> = new Set();
  private static isFetching = false;

  async fetchExternalQuestions(): Promise<void> {
    if (QuestionService.isFetching) return;
    QuestionService.isFetching = true;

    try {
      const difficulty = ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)];
      const response = await fetch(`https://opentdb.com/api.php?amount=50&category=9&difficulty=${difficulty}&type=multiple`);
      const data = await response.json() as any;
      
      if (data.results) {
        const newQuestions = data.results.map((q: any) => {
          const options = [...q.incorrect_answers];
          const correctIndex = Math.floor(Math.random() * (options.length + 1));
          options.splice(correctIndex, 0, q.correct_answer);
          const uniqueId = `ext-${Math.random().toString(36).substring(2, 10)}`;

          return {
            id: uniqueId,
            text: this.decodeHtml(q.question),
            options: options.map(opt => this.decodeHtml(opt)),
            correctIndex,
            category: q.category,
          };
        });

        QuestionService.dynamicQuestions = [...QuestionService.dynamicQuestions, ...newQuestions];
        console.log(`[Trivia] Pool replenished. Total unique questions: ${QuestionService.dynamicQuestions.length}`);
      }
    } catch (error) {
      console.error('[Trivia] Fetch error:', error);
    } finally {
      QuestionService.isFetching = false;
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
      .replace(/&lsquo;/g, "'")
      .replace(/&deg;/g, "°");
  }

  getRandomQuestion(excludeIds: string[], difficulty: Difficulty): Question {
    // Filter out locally excluded (current match) AND globally used (previous games)
    const available = QuestionService.dynamicQuestions.filter(q => 
      !excludeIds.includes(q.id) && !QuestionService.usedGlobalIds.has(q.id)
    );

    // If variety is dropping, trigger a background fetch for future games
    if (available.length < 20) {
      this.fetchExternalQuestions();
    }

    if (available.length === 0) {
      // Emergency fallback to static list if OpenTDB is down
      const staticPool = QUESTIONS.filter(q => !excludeIds.includes(q.id));
      return staticPool[Math.floor(Math.random() * staticPool.length)] || QUESTIONS[0];
    }

    const selected = available[Math.floor(Math.random() * available.length)];
    
    // Mark as consumed FOREVER for this server instance
    QuestionService.usedGlobalIds.add(selected.id);
    
    return selected;
  }

  getQuestionById(id: string): Question | null {
    return QuestionService.dynamicQuestions.find(q => q.id === id) || QUESTIONS.find(q => q.id === id) || null;
  }

  validateAnswer(questionId: string, answerIndex: number): boolean {
    const question = this.getQuestionById(questionId);
    return question ? question.correctIndex === answerIndex : false;
  }
}
