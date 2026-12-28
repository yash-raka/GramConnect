/**
 * ============================================================================
 * FILE: client/src/main.jsx
 * PURPOSE: Entry point for the React.js application. Mounts the root <App />
 *          component into the #root DOM element and imports global Tailwind CSS.
 * ============================================================================
 */

import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Create React 18 root and render the main application
createRoot(document.getElementById('root')).render(<App />);
