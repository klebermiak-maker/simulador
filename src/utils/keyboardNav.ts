import React from 'react';

/**
 * Navegação WAI-ARIA padrão para grupos role="tablist" usando
 * Setas (Esquerda/Direita), Home e End, movendo foco e seleção juntos.
 */
export function handleTablistKeyDown(
  e: React.KeyboardEvent<HTMLElement>,
  currentIndex: number,
  totalCount: number,
  onSelectIndex: (nextIndex: number) => void
): void {
  if (totalCount <= 1) return;

  let nextIndex: number | null = null;
  if (e.key === 'ArrowRight') {
    nextIndex = (currentIndex + 1) % totalCount;
  } else if (e.key === 'ArrowLeft') {
    nextIndex = (currentIndex - 1 + totalCount) % totalCount;
  } else if (e.key === 'Home') {
    nextIndex = 0;
  } else if (e.key === 'End') {
    nextIndex = totalCount - 1;
  }

  if (nextIndex === null) return;

  e.preventDefault();
  onSelectIndex(nextIndex);

  const tablist = e.currentTarget.closest('[role="tablist"]');
  if (tablist) {
    const tabs = Array.from(
      tablist.querySelectorAll<HTMLElement>('[role="tab"]:not([disabled])')
    );
    const targetTab = tabs[nextIndex];
    if (targetTab) {
      window.requestAnimationFrame(() => targetTab.focus());
    }
  }
}
