import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { submissionFixture } from '../mocks/submission-history.fixture';
import { SubmissionHistoryList } from './SubmissionHistoryList';

describe('submission history presentation', () => {
  it('renders the submission number, historical submitter, note and explicit review outcome', () => {
    const html = renderToStaticMarkup(<SubmissionHistoryList items={[submissionFixture({ decision: 'REJECTED', reviewOutcome: 'TASK_CANCELLED' })]} />);
    expect(html).toContain('Lần nộp 1');
    expect(html).toContain('Người nộp cũ');
    expect(html).toContain('Đóng do hủy nhiệm vụ');
    expect(html).not.toContain('Yêu cầu làm lại');
  });
  it('escapes user-authored result notes', () => {
    const html = renderToStaticMarkup(<SubmissionHistoryList items={[submissionFixture({ resultNote: '<script>alert(1)</script>' })]} />);
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
  });
});
