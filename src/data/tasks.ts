import type { TaskLogEntry } from '../types';
import { MAIN_SECTIONS } from './topics';
import rawTasks from './generated-tasks.json';

const taskImageModules = import.meta.glob<string>(
  '../../content/tasks/*/images/*.{png,jpg,jpeg,webp,gif,svg,PNG,JPG,JPEG,WEBP,GIF,SVG}',
  { eager: true, import: 'default' }
);

export function resolveTaskImageUrl(src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  const normalized = src.replace(/^\.\//, '');
  const moduleKey = `../../content/tasks/${normalized}`;
  return taskImageModules[moduleKey] || src;
}

export const TASK_LOG_ITEMS: TaskLogEntry[] = (rawTasks as unknown as TaskLogEntry[]).map(task => ({
  ...task,
  steps: task.steps.map(step => ({
    ...step,
    ...(step.blocks
      ? {
          blocks: step.blocks.map(block =>
            block.type === 'image'
              ? { ...block, src: resolveTaskImageUrl(block.src) }
              : block
          )
        }
      : {})
  }))
}));

export interface TaskSubsectionConfig {
  label: string;
  description: string;
  emptyMessage?: string;
}

export const TASK_SUBSECTIONS: Record<string, TaskSubsectionConfig[]> = {
  'ACE & MQ': [
    {
      label: 'Fundamentals',
      description: 'Core IBM ACE, MQ, ESQL, and ODBC tasks used in day-to-day integration development.'
    },
    {
      label: 'Nice to Know',
      description: 'Extra real-world patterns, validation utilities, and practical ESQL techniques.'
    },
    {
      label: 'From the PDF (Course Exercises Guide)',
      description: 'Hands-on exercises and solutions from the IBM ACE Course Exercises Guide PDF.',
      emptyMessage: 'Ready for Course Exercises Guide PDF exercises — tasks added to this section will appear here.'
    }
  ]
};

export const EXTRA_TASK_TOPICS: string[] = [];

const CANONICAL_TASK_TOPICS: string[] = MAIN_SECTIONS
  .filter(sec => sec.part !== 'Part 6: ESQL')
  .map(sec => sec.label);

const POPULATED_TOPIC_SET = new Set(TASK_LOG_ITEMS.map(task => task.topic));

export const ACTIVE_TASK_TOPICS: string[] = CANONICAL_TASK_TOPICS.filter(
  label => POPULATED_TOPIC_SET.has(label) || Boolean(TASK_SUBSECTIONS[label])
);

export const TASK_TOPICS: string[] = ACTIVE_TASK_TOPICS;
