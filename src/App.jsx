import { HashRouter, Route, Routes } from 'react-router-dom';
import Index from './pages/Index.jsx';
import RecipeDetail from './pages/RecipeDetail.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/recipe/:id" element={<RecipeDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </HashRouter>
  );
}
