import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProspectingPage from '@/pages/ProspectingPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ProspectingPage />} />
      </Routes>
    </BrowserRouter>
  );
}
