import { curriculum } from '../data/curriculum.js';

export const allLessons = curriculum.flatMap((module) => module.lessons.flatMap(([title, topics], lessonIndex) =>
  topics.map((topic, topicIndex) => ({
    id: `${module.id}-${lessonIndex}-${topicIndex}`,
    moduleId: module.id,
    moduleTitle: module.title,
    lessonTitle: title,
    topic,
    lessonIndex,
    topicIndex,
    module,
  }))
));

export const getLessonById = (id) => allLessons.find((lesson) => lesson.id === id) || allLessons[0];
