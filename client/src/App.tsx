import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';

const FormBuilder = () => <div style={{ padding: '20px' }}>Конструктор (в розробці)</div>;
const FormFiller = () => <div style={{ padding: '20px' }}>Заповнення (в розробці)</div>;
const FormResponses = () => <div style={{ padding: '20px' }}>Відповіді (в розробці)</div>;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/forms/new" element={<FormBuilder />} />
        <Route path="/forms/:id/fill" element={<FormFiller />} />
        <Route path="/forms/:id/responses" element={<FormResponses />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
