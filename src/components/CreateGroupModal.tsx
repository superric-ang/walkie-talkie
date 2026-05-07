import { useState } from 'react';
import { useStore } from '../store/useStore';
import { X } from 'lucide-react';

export default function CreateGroupModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const addGroup = useStore((state) => state.addGroup);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      const groupId = Date.now().toString();
      addGroup({
        id: groupId,
        name: name.trim(),
        members: [],
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-walkie-dark p-6 rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-walkie-green">Create Group</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-700 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Group name"
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-walkie-green mb-4"
            maxLength={30}
            autoFocus
            required
          />

          <button
            type="submit"
            className="w-full py-3 bg-walkie-green text-black font-bold rounded-lg hover:bg-green-400 transition-colors"
          >
            Create
          </button>
        </form>
      </div>
    </div>
  );
}
