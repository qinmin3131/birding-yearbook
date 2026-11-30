import { createRoot } from 'react-dom/client';
import { Probe } from '../features/Probe';
import { xiaohongshuAdapter } from '../platforms/xiaohongshu';
createRoot(document.getElementById('root')!).render(<Probe adapter={xiaohongshuAdapter} />);
