import { createRoot } from 'react-dom/client';
import { useSyncExternalStore } from 'react';
import ProjectView from './chapters/ProjectView';
import { workItems, type Slug } from './content';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function subscribe(update: () => void) {
  reduced.addEventListener('change', update);
  return () => reduced.removeEventListener('change', update);
}

function Study({slug}: {slug: Slug}) {
  const quiet = useSyncExternalStore(subscribe, () => reduced.matches);
  return <ProjectView slug={slug} reduced={quiet} />;
}

function mount(node: HTMLElement, slug: Slug) {
  const root = createRoot(node);
  root.render(<Study slug={slug} />);
  return () => root.unmount();
}

Object.assign(window, { technical: {mount, items: workItems.map(p => [p.slug,p.title,p.tag])} });
