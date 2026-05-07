import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Radio } from 'lucide-react';

export default function Login() {
  const [name, setName] = useState('');
  const setUsername = useStore((state) => state.setUsername);
  const error = useStore((state) => state.error);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      setUsername(name.trim());
    }
  };

  return (
    <div className="min-h-screen bg-walkie-darker flex items-center justify-center p-4">
      <div className="bg-walkie-dark p-8 rounded-lg shadow-lg max-w-md w-full">
        <div className="flex items-center justify-center mb-6">
          <Radio className="w-12 h-12 text-walkie-green mr-3" />
          <h1 className="text-3xl font-bold text-walkie-green">Walkie Talkie</h1>
        </div>

        <p className="text-gray-400 text-center mb-6">
          Push-to-talk realtime voice communication
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your username"
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-walkie-green mb-4"
            maxLength={20}
            required
          />

          {error && (
            <p className="text-red-500 text-sm mb-4">{error}</p>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-walkie-green text-black font-bold rounded-lg hover:bg-green-400 transition-colors"
          >
            Join
          </button>
        </form>
      </div>
    </div>
  );
}
