export function getMatchVariant(score) {
  if (score >= 75) return 'teal';
  if (score >= 50) return 'amber';
  return 'rose';
}

export function getDeadlineBadgeProps(status, t) {
  if (status === 'completed') {
    return { variant: 'emerald', label: t.status.completed };
  }
  if (status === 'due_soon') {
    return { variant: 'rose', label: t.status.due_soon };
  }
  return { variant: 'navy', label: t.status.upcoming };
}
