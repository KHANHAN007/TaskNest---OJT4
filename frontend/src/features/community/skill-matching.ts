export type SkillMatchResult = {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  hoursCompatible: boolean;
  summaryLabel: string;
};

const SKILL_ALIASES: Record<string, string> = {
  reactjs: 'react',
  'react.js': 'react',
  ts: 'typescript',
  js: 'javascript',
  nodejs: 'node',
  'node.js': 'node',
  springboot: 'spring boot',
  spring: 'spring boot',
  postgres: 'postgresql',
  mysql8: 'mysql',
  tailwindcss: 'tailwind',
  'tailwind css': 'tailwind',
};

export function normalizeSkill(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  return SKILL_ALIASES[cleaned] ?? cleaned;
}

export function splitSkills(raw: string | string[] | undefined | null): string[] {
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : raw.split(/[,，;/|]+/);
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of list) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    const norm = normalizeSkill(trimmed);
    if (!seen.has(norm)) {
      seen.add(norm);
      result.push(trimmed);
    }
  }
  return result;
}

export function computeSkillMatch(
  requiredSkillsRaw: string | string[],
  userSkillsRaw: string | string[],
  requiredWeeklyHours?: number,
  userAvailableHours?: number
): SkillMatchResult {
  const required = splitSkills(requiredSkillsRaw);
  const userSkills = splitSkills(userSkillsRaw);
  const userNormalized = new Set(userSkills.map(normalizeSkill));

  if (required.length === 0) {
    return {
      score: 100,
      matchedSkills: [],
      missingSkills: [],
      hoursCompatible: true,
      summaryLabel: 'Phù hợp 100%',
    };
  }

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const req of required) {
    const reqNorm = normalizeSkill(req);
    const matched =
      userNormalized.has(reqNorm) ||
      [...userNormalized].some((u) => u.includes(reqNorm) || reqNorm.includes(u));
    if (matched) matchedSkills.push(req);
    else missingSkills.push(req);
  }

  const skillRatio = matchedSkills.length / required.length;
  const hoursCompatible =
    !requiredWeeklyHours ||
    !userAvailableHours ||
    userAvailableHours >= requiredWeeklyHours;

  let score = Math.round(skillRatio * 85 + (hoursCompatible ? 15 : Math.min(15, Math.round((userAvailableHours ?? 0) / (requiredWeeklyHours || 1) * 15))));
  if (matchedSkills.length === 0) score = Math.min(score, 15);
  score = Math.max(0, Math.min(100, score));

  const summaryLabel = `Phù hợp ${score}% · Khớp ${matchedSkills.length}/${required.length} kỹ năng`;
  return {
    score,
    matchedSkills,
    missingSkills,
    hoursCompatible,
    summaryLabel,
  };
}

const PROFILE_SKILLS_KEY = 'tasknest:my-matching-skills';
const DEFAULT_USER_SKILLS = 'React, TypeScript, Spring Boot, Java, MySQL, Docker, Tailwind CSS';

export function getSavedMatchingSkills(): { skills: string; weeklyHours: number } {
  try {
    const raw = window.localStorage.getItem(PROFILE_SKILLS_KEY);
    if (!raw) return { skills: DEFAULT_USER_SKILLS, weeklyHours: 25 };
    const parsed = JSON.parse(raw) as { skills?: string; weeklyHours?: number };
    return {
      skills: typeof parsed.skills === 'string' && parsed.skills.trim() ? parsed.skills : DEFAULT_USER_SKILLS,
      weeklyHours: typeof parsed.weeklyHours === 'number' && parsed.weeklyHours > 0 ? parsed.weeklyHours : 25,
    };
  } catch {
    return { skills: DEFAULT_USER_SKILLS, weeklyHours: 25 };
  }
}

export function saveMatchingSkills(skills: string, weeklyHours: number) {
  try {
    window.localStorage.setItem(PROFILE_SKILLS_KEY, JSON.stringify({ skills, weeklyHours }));
  } catch {
    // Ignore storage error
  }
}
