import { createRoot } from 'react-dom/client';
import '@fontsource/gabarito/latin-600.css'; import '@fontsource/gabarito/latin-700.css';
import '@fontsource/instrument-sans/latin-400.css'; import '@fontsource/instrument-sans/latin-600.css';
import './style.css';
import { App } from './App.tsx';
createRoot(document.getElementById('root')!).render(<App />);
