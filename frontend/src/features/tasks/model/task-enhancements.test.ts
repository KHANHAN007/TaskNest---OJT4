import { describe, expect, it } from 'vitest';
import {
  addTaskChecklistItem,
  removeTaskChecklistItem,
  suggestChecklistSteps,
  summarizeChecklist,
  toggleTaskChecklistItem,
} from './task-checklist';
import {
  getTagMeta,
  getTaskTags,
  isTaskPinned,
  toggleTaskPin,
  toggleTaskTag,
} from './task-organization';
import {
  deriveTaskDraftFromMessage,
  extractTaskReferences,
  togglePinChatMessage,
} from '../../messaging/chat-enhancements';
import { computeSkillMatch } from '../../community/skill-matching';

describe('New product enhancements suite', () => {
  it('manages task checklist items, toggles completion and suggests steps from description or AI hint', () => {
    const taskId = 'test-checklist-101';
    const afterAdd1 = addTaskChecklistItem(taskId, 'Thiết kế schema bảng mới');
    const afterAdd2 = addTaskChecklistItem(taskId, 'Viết unit test cho API');
    expect(afterAdd1).toHaveLength(1);
    expect(afterAdd2).toHaveLength(2);

    const toggled = toggleTaskChecklistItem(taskId, afterAdd2[0].id);
    expect(summarizeChecklist(toggled)).toEqual({
      total: 2,
      completed: 1,
      percent: 50,
    });

    const afterRemove = removeTaskChecklistItem(taskId, afterAdd2[0].id);
    expect(afterRemove).toHaveLength(1);

    const suggested = suggestChecklistSteps(
      'Xây dựng module báo cáo',
      '- Kiểm tra phân quyền dự án\n- Viết truy vấn thống kê\n- Xuất file CSV UTF-8',
      'Bổ sung kiểm thử biên'
    );
    expect(suggested.length).toBeGreaterThanOrEqual(3);
    expect(suggested[0]).toContain('Kiểm tra phân quyền dự án');
  });

  it('toggles task color tags and per-user pinned tasks', () => {
    const taskId = 'test-org-202';
    const userId = 'user-test-1';
    expect(getTaskTags(taskId)).toEqual([]);
    expect(toggleTaskTag(taskId, 'BACKEND')).toEqual(['BACKEND']);
    expect(toggleTaskTag(taskId, 'FEATURE')).toEqual(['BACKEND', 'FEATURE']);
    expect(getTagMeta('BACKEND').label).toBe('Backend / API');
    expect(toggleTaskTag(taskId, 'BACKEND')).toEqual(['FEATURE']);

    expect(isTaskPinned(taskId, userId)).toBe(false);
    expect(toggleTaskPin(taskId, userId)).toBe(true);
    expect(isTaskPinned(taskId, userId)).toBe(true);
    expect(toggleTaskPin(taskId, userId)).toBe(false);
    expect(isTaskPinned(taskId, userId)).toBe(false);
  });

  it('extracts #TSK-... references, derives task drafts and pins chat messages', () => {
    const refs = extractTaskReferences('Anh em kiểm tra giúp #TSK-12 và TSK-45 nhé, #TSK-12 cần xong hôm nay.');
    expect(refs).toEqual([
      { code: 'TSK-12', taskNumber: '12' },
      { code: 'TSK-45', taskNumber: '45' },
    ]);

    const msg = {
      id: 88,
      sender_user_id: 'u1',
      sender_name: 'Nguyễn An',
      body: 'Tối ưu tốc độ tải trang thông báo. Cần gộp API read-all thành 1 lần gọi.',
      created_at: '2026-11-22T01:00:00Z',
    };
    const draft = deriveTaskDraftFromMessage(msg);
    expect(draft.title).toBe('Tối ưu tốc độ tải trang thông báo');
    expect(draft.description).toContain('Nguyễn An');

    const pinned = togglePinChatMessage(501, msg);
    expect(pinned).toHaveLength(1);
    expect(pinned[0].id).toBe(88);
    expect(togglePinChatMessage(501, msg)).toHaveLength(0);
  });

  it('calculates skill & weekly availability matching scores with alias normalization', () => {
    const fullMatch = computeSkillMatch(
      'ReactJS, TypeScript, Spring, MySQL',
      'React, TS, Spring Boot, MySQL, Docker',
      20,
      25
    );
    expect(fullMatch.score).toBe(100);
    expect(fullMatch.matchedSkills).toHaveLength(4);
    expect(fullMatch.missingSkills).toHaveLength(0);
    expect(fullMatch.hoursCompatible).toBe(true);

    const partialMatch = computeSkillMatch(
      'React, Go, Kubernetes, Rust',
      'React, TypeScript',
      30,
      15
    );
    expect(partialMatch.matchedSkills).toEqual(['React']);
    expect(partialMatch.missingSkills).toEqual(['Go', 'Kubernetes', 'Rust']);
    expect(partialMatch.hoursCompatible).toBe(false);
    expect(partialMatch.score).toBeGreaterThan(20);
    expect(partialMatch.score).toBeLessThan(50);
  });
});
