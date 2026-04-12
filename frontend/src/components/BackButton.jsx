import { useNavigate } from 'react-router-dom';

export default function BackButton({ label = 'Back' }) {
  const navigate = useNavigate();
  return (
    <button
      className="back-btn"
      onClick={() => navigate(-1)}
      aria-label="Go back"
    >
      ← {label}
    </button>
  );
}
