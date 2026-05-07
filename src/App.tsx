import { useState, useEffect, useCallback } from 'react';
import { useStore, createGroupRoomName, createPrivateRoomName } from './store/useStore';
import Login from './components/Login';
import UsersList from './components/UsersList';
import GroupsList from './components/GroupsList';
import CreateGroupModal from './components/CreateGroupModal';
import PTTButton from './components/PTTButton';
import { Radio, PhoneOff, LogOut, MessageCircle } from 'lucide-react';

function App() {
  const username = useStore((state) => state.username);
  const setUsername = useStore((state) => state.setUsername);
  const connect = useStore((state) => state.connect);
  const disconnect = useStore((state) => state.disconnect);
  const activeCall = useStore((state) => state.activeCall);
  const setActiveCall = useStore((state) => state.setActiveCall);
  const groups = useStore((state) => state.groups);
  const setGroups = useStore((state) => state.setGroups);
  const isConnecting = useStore((state) => state.isConnecting);

  const [showCreateGroup, setShowCreateGroup] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('walkie-talkie-groups');
    if (saved) {
      try {
        setGroups(JSON.parse(saved));
      } catch {
        // ignore parse errors
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('walkie-talkie-groups', JSON.stringify(groups));
  }, [groups]);

  const handleLogout = useCallback(async () => {
    await disconnect();
    setUsername('');
  }, [disconnect, setUsername]);

  const handleJoinGroup = useCallback(async (groupId: string) => {
    if (activeCall?.type === 'group' && activeCall?.roomName === createGroupRoomName(groupId)) {
      await disconnect();
      setActiveCall(null);
    } else {
      await disconnect();
      setActiveCall({
        type: 'group',
        roomName: createGroupRoomName(groupId),
      });
      await connect(createGroupRoomName(groupId));
    }
  }, [activeCall, disconnect, setActiveCall, connect]);

  const handlePrivateCall = useCallback(async (peerIdentity: string) => {
    if (activeCall?.type === 'private' && activeCall?.peerIdentity === peerIdentity) {
      await disconnect();
      setActiveCall(null);
    } else {
      await disconnect();
      setActiveCall({
        type: 'private',
        roomName: createPrivateRoomName(username, peerIdentity),
        peerIdentity,
      });
      await connect(createPrivateRoomName(username, peerIdentity));
    }
  }, [activeCall, username, disconnect, setActiveCall, connect]);

  const handleEndCall = useCallback(async () => {
    await disconnect();
    setActiveCall(null);
  }, [disconnect, setActiveCall]);

  if (!username) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-walkie-darker p-4">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Radio className="w-8 h-8 text-walkie-green mr-3" />
            <h1 className="text-2xl font-bold text-walkie-green">Walkie Talkie</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-gray-400">@{username}</span>
            <button
              onClick={handleLogout}
              className="p-2 bg-gray-700 hover:bg-gray-600 rounded-full transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <UsersList onPrivateCall={handlePrivateCall} />
          </div>

          <div className="lg:col-span-2">
            <div className="bg-walkie-dark rounded-lg p-6">
              <div className="flex flex-col items-center">
                <PTTButton />

                {activeCall && (
                  <div className="mt-6 flex flex-col items-center">
                    <div className="flex items-center gap-2 mb-4">
                      {activeCall.type === 'group' ? (
                        <>
                          <MessageCircle className="w-5 h-5 text-walkie-green" />
                          <span className="text-white">
                            {groups.find((g) => createGroupRoomName(g.id) === activeCall.roomName)?.name || 'Group'}
                          </span>
                        </>
                      ) : (
                        <>
                          <PhoneOff className="w-5 h-5 text-walkie-green" />
                          <span className="text-white">Private with {activeCall.peerIdentity}</span>
                        </>
                      )}
                    </div>
                    <button
                      onClick={handleEndCall}
                      className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition-colors"
                    >
                      End Call
                    </button>
                  </div>
                )}

                {isConnecting && (
                  <p className="mt-4 text-walkie-green animate-pulse">Connecting...</p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <GroupsList
              onJoinGroup={handleJoinGroup}
              onCreateGroup={() => setShowCreateGroup(true)}
            />
          </div>
        </div>
      </div>

      {showCreateGroup && (
        <CreateGroupModal onClose={() => setShowCreateGroup(false)} />
      )}
    </div>
  );
}

export default App;
