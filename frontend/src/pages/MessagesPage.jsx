import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Loader2,
  MessageSquare,
  Search,
  Send,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useMarketplace } from '../context/useMarketplace';
import {
  API_BASE_URL,
  messageService,
  TOKEN_STORAGE_KEY,
} from '../services/api';
import { extractErrorMessage, formatRelativeTime } from '../utils/constants';
import EmptyState from '../components/EmptyState';

const QUICK_REPLIES = [
  'Is this still available?',
  'Can we meet near Central Library?',
  'Is the price negotiable?',
];

export default function MessagesPage() {
  const { user } = useAuth();
  const { showToast } = useMarketplace();
  const [searchParams, setSearchParams] = useSearchParams();

  const paramConvId = searchParams.get('conv');
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(paramConvId || null);
  const [messages, setMessages] = useState([]);
  const [threadSearch, setThreadSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [mobileShowChat, setMobileShowChat] = useState(Boolean(paramConvId));

  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const socketRef = useRef(null);

  useEffect(() => {
    let active = true;
    messageService
      .getConversations()
      .then((res) => {
        if (!active) return;
        const list = res.data.conversations || [];
        setConversations(list);
        if (!paramConvId && list.length > 0) {
          setSelectedId((prev) => prev || list[0]._id);
        }
        setErrorMsg('');
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(extractErrorMessage(err, 'Failed to load conversations.'));
      })
      .finally(() => {
        if (active) setLoadingConvs(false);
      });

    return () => {
      active = false;
    };
  }, [paramConvId]);

  const activeConvId = paramConvId || selectedId;
  const activeConv =
    conversations.find((c) => c._id === activeConvId) || null;

  useEffect(() => {
    if (!activeConvId) return;

    let active = true;
    messageService
      .getMessages(activeConvId)
      .then((res) => {
        if (!active) return;
        setMessages(res.data.messages || []);
      })
      .catch((err) => {
        if (!active) return;
        showToast(extractErrorMessage(err, 'Could not load messages.'), 'info');
      })
      .finally(() => {
        if (active) setLoadingMsgs(false);
      });

    return () => {
      active = false;
    };
  }, [activeConvId, showToast]);

  // Connect Socket.IO for live conversation updates
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return;

    const socket = io(API_BASE_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('message:new', (incoming) => {
      setMessages((prev) =>
        prev.some((m) => m._id === incoming._id) ? prev : [...prev, incoming]
      );
      setConversations((prev) =>
        prev.map((c) =>
          c._id === incoming.conversation
            ? { ...c, lastMessage: incoming.text, lastMessageAt: incoming.createdAt }
            : c
        )
      );
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (socketRef.current && activeConvId) {
      socketRef.current.emit('conversation:join', activeConvId);
    }
  }, [activeConvId]);

  const getOtherParticipant = useCallback(
    (conv) => {
      const participants = conv.participants || [];
      return (
        participants.find((p) => (p._id || p) !== user?.id) ||
        participants[0] || { name: 'Campus Student', hostel: 'Main Campus' }
      );
    },
    [user]
  );

  const filteredConversations = useMemo(() => {
    const q = threadSearch.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((conv) => {
      const other = getOtherParticipant(conv);
      return (
        (other.name || '').toLowerCase().includes(q) ||
        (conv.listing?.title || '').toLowerCase().includes(q)
      );
    });
  }, [conversations, threadSearch, getOtherParticipant]);

  const selectConversation = (convId) => {
    setSelectedId(convId);
    setLoadingMsgs(true);
    setSearchParams({ conv: convId }, { replace: true });
    setMobileShowChat(true);
  };

  const submitMessage = async (textToSend) => {
    const trimmed = textToSend.trim();
    if (!activeConvId || !trimmed) return;

    setSending(true);
    try {
      const res = await messageService.sendMessage(activeConvId, trimmed);
      const created = res.data.message;
      setMessages((prev) =>
        prev.some((m) => m._id === created._id) ? prev : [...prev, created]
      );
      setConversations((prev) =>
        prev.map((c) =>
          c._id === activeConvId
            ? { ...c, lastMessage: trimmed, lastMessageAt: created.createdAt }
            : c
        )
      );
      setDraft('');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to send message.'), 'info');
    } finally {
      setSending(false);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    submitMessage(draft);
  };

  if (loadingConvs) {
    return (
      <div className="container page-content">
        <div className="loading-state-card">
          <Loader2 size={28} className="spin-icon" />
          <p>Loading campus messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-content">
      <div className="page-header-row">
        <div>
          <h1>Campus Messages</h1>
          <p>Coordinate safe campus meetups directly with fellow students</p>
        </div>
      </div>

      {errorMsg ? (
        <div className="error-state-card">
          <AlertCircle size={22} />
          <p>{errorMsg}</p>
        </div>
      ) : conversations.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Open any listing and click 'Chat with Seller' to start a conversation."
          actionLabel="Explore Listings"
          actionTo="/explore"
        />
      ) : (
        <div
          className={`chat-shell ${
            mobileShowChat ? 'mobile-chat-open' : 'mobile-list-open'
          }`}
        >
          <aside className="chat-sidebar">
            <div className="chat-sidebar-search">
              <Search size={16} />
              <input
                type="search"
                placeholder="Search chats..."
                value={threadSearch}
                onChange={(e) => setThreadSearch(e.target.value)}
                aria-label="Search conversations"
              />
            </div>

            <div className="chat-thread-list">
              {filteredConversations.map((conv) => {
                const other = getOtherParticipant(conv);
                const isActive = activeConv?._id === conv._id;
                return (
                  <button
                    key={conv._id}
                    type="button"
                    className={`chat-thread-item ${
                      isActive ? 'is-active' : ''
                    }`}
                    onClick={() => selectConversation(conv._id)}
                  >
                    <div className="chat-avatar">
                      {(other.name || 'CS')
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div className="chat-thread-meta">
                      <div className="chat-thread-top">
                        <strong>{other.name}</strong>
                        <span>{formatRelativeTime(conv.lastMessageAt)}</span>
                      </div>
                      <p className="chat-thread-listing">
                        {conv.listing?.title || 'Campus Chat'}
                      </p>
                      <p className="chat-thread-preview">
                        {conv.lastMessage || 'Start chatting...'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          <section className="chat-main">
            {activeConv ? (
              <>
                <div className="chat-main-header">
                  <div className="chat-header-left">
                    <button
                      type="button"
                      className="chat-mobile-back"
                      onClick={() => setMobileShowChat(false)}
                      aria-label="Back to conversations"
                    >
                      <ArrowLeft size={18} />
                    </button>
                    <div>
                      <h3>{getOtherParticipant(activeConv).name}</h3>
                      <span className="chat-subtext">
                        {getOtherParticipant(activeConv).hostel || 'Main Campus'}
                      </span>
                    </div>
                  </div>

                  {activeConv.listing && (
                    <Link
                      to={`/product/${activeConv.listing._id}`}
                      className="chat-listing-pill"
                    >
                      <span>
                        {activeConv.listing.title} · ₹{activeConv.listing.price}
                      </span>
                      <ExternalLink size={14} />
                    </Link>
                  )}
                </div>

                <div className="chat-messages-scroll">
                  {loadingMsgs ? (
                    <div className="loading-state-card">
                      <Loader2 size={22} className="spin-icon" />
                      <p>Loading messages...</p>
                    </div>
                  ) : messages.length === 0 ? (
                    <p className="muted-copy">
                      No messages yet. Say hi to arrange a campus meetup!
                    </p>
                  ) : (
                    messages.map((msg) => {
                      const senderId = msg.sender?._id || msg.sender;
                      const isMe = senderId === user?.id;
                      return (
                        <div
                          key={msg._id}
                          className={`chat-bubble-row ${
                            isMe ? 'is-me' : 'is-them'
                          }`}
                        >
                          <div className="chat-bubble">
                            <p>{msg.text}</p>
                            <span className="chat-time">
                              {formatRelativeTime(msg.createdAt)}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="chat-quick-replies">
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      className="chip-btn"
                      onClick={() => submitMessage(qr)}
                      disabled={sending}
                    >
                      {qr}
                    </button>
                  ))}
                </div>

                <form className="chat-composer" onSubmit={handleSend}>
                  <input
                    type="text"
                    placeholder="Write a message about meetup time or item condition..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    aria-label="Message text"
                  />
                  <button
                    type="submit"
                    className="btn btn-electric"
                    disabled={sending}
                  >
                    <Send size={16} />
                    <span>{sending ? 'Sending...' : 'Send'}</span>
                  </button>
                </form>
              </>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}
