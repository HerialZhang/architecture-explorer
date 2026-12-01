import {createRoot} from 'react-dom/client';import App from './App';import './styles.css';
import {archiveAddress} from './lib/route';
const archive=archiveAddress(location.href);
if(archive)location.replace(archive);else createRoot(document.getElementById('root')!).render(<App/>);
