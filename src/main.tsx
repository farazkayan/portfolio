import {StrictMode} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// /projects and /photography arrive as finished HTML from the build.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
