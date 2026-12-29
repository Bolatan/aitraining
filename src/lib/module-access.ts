import type { IModule } from '@/models';
import type { TokenPayload } from './auth';
export function moduleView(m: IModule, user: TokenPayload | null) {
  const { _id, order, slug, title, accentColor, estMinutes, isCapstone, isToolkit } = m;
  const summary = { _id, order, slug, title, accentColor, estMinutes, isCapstone, isToolkit };
  if (!user?.isAuthorized && !user?.isAdmin) return { ...summary, objectives: [], lessons: [], quiz: [], exercise: '', tip: '' };
  return { ...summary, objectives: m.objectives, lessons: m.lessons, exercise: m.exercise, tip: m.tip, quiz: m.quiz.map(q => ({ questionText: q.questionText, options: q.options })) };
}
