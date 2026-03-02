import { Link } from 'react-router-dom';

export const Home = () => {
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Lite-клон Google Forms</h1>
      <Link to="/forms/new">
        <button style={{ padding: '10px 20px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          + Створити нову форму
        </button>
      </Link>
    </div>
  );
};
