import { createRoot } from 'react-dom/client';
import { Probe } from '../features/Probe';
import { webAdapter } from '../platforms/web';
createRoot(document.getElementById('root')!).render(<Probe adapter={webAdapter} />);
