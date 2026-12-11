import { createRoot } from 'react-dom/client';
import { PocApp } from './PocApp';

const container = document.getElementById('root');
if (!container) throw new Error('missing #root');

createRoot(container).render(<PocApp />);
