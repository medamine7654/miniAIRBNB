import React, { useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { BookingStatus } from '../types';

const STATUS_BADGE: Record<BookingStatus, string> = {
  CONFIRMED: 'bg-success-container text-on-success-container',
  PENDING: 'bg-warning-container text-on-warning-container',
  CANCELLED: 'bg-light-error-container text-light-on-error-container',
};

export const MessagesInboxView: React.FC = () => {
  const {
    threads,
    selectedThreadId,
    setSelectedThreadId,
    markThreadRead,
    sendMessage,
    navigate,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [draft, setDraft] = useState('');

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (t) =>
        t.hostName.toLowerCase().includes(q) ||
        t.propertyTitle.toLowerCase().includes(q),
    );
  }, [threads, searchQuery]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === selectedThreadId) ?? threads[0],
    [threads, selectedThreadId],
  );

  const handleSelectThread = (id: string) => {
    setSelectedThreadId(id);
    markThreadRead(id);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    sendMessage(activeThread.id, draft);
    setDraft('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Messages</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Direct guest–host conversations linked to your active bookings.
          </p>
        </div>
      </div>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded grid grid-cols-1 lg:grid-cols-12 min-h-[620px] overflow-hidden">
        {/* Left Column: Thread List */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-light-outline-variant flex flex-col">
          <div className="p-4 border-b border-light-outline-variant">
            <div className="relative flex items-center">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3 pointer-events-none"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hosts or stays"
                className="w-full pl-9 pr-3 py-2 rounded-sm bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {filteredThreads.length === 0 ? (
              <div className="p-6 text-center font-body text-body-sm text-light-on-surface-variant">
                No conversations match &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              filteredThreads.map((thread) => {
                const isSelected = activeThread?.id === thread.id;
                const lastMsg = thread.messages[thread.messages.length - 1];
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => handleSelectThread(thread.id)}
                    className={`p-4 text-left flex items-start gap-gutter-sm transition-colors duration-state-change cursor-pointer ${
                      isSelected
                        ? 'bg-light-surface-container-low'
                        : 'hover:bg-light-surface-container-low'
                    }`}
                  >
                    <SafeImage
                      src={thread.hostAvatar}
                      alt={thread.hostName}
                      fallbackText={thread.hostInitials}
                      className="w-11 h-11 rounded-full object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface truncate">
                          {thread.hostName}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant shrink-0">
                          {lastMsg?.timestamp ?? ''}
                        </span>
                      </div>
                      <p
                        className={`font-label text-label-md truncate ${
                          isSelected ? 'text-light-primary' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {thread.propertyTitle}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {lastMsg?.text}
                      </p>
                    </div>
                    {thread.unreadCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm tabular-nums shrink-0">
                        {thread.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Column: Active Conversation */}
        {activeThread ? (
          <div className="lg:col-span-8 flex flex-col justify-between">
            {/* Thread Header */}
            <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md bg-light-surface-container-lowest">
              <div className="flex items-center gap-gutter-sm">
                <SafeImage
                  src={activeThread.hostAvatar}
                  alt={activeThread.hostName}
                  fallbackText={activeThread.hostInitials}
                  className="w-10 h-10 rounded-full object-cover shrink-0"
                />
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface">
                    {activeThread.hostName} · Propriétaire
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {activeThread.propertyTitle} · {activeThread.dateRange} ·{' '}
                    {activeThread.nightlyRate} DT/night
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-gutter-sm">
                <span
                  className={`px-2.5 py-1 rounded-full font-label text-label-md ${
                    STATUS_BADGE[activeThread.bookingStatus]
                  }`}
                >
                  {activeThread.bookingStatus}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('property-detail', activeThread.propertyId)}
                  className="px-3 py-1.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface hover:border-light-primary cursor-pointer"
                >
                  View Stay
                </button>
              </div>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 p-6 flex flex-col gap-gutter-md bg-light-surface overflow-y-auto max-h-[460px]">
              {activeThread.messages.map((msg) => {
                const isMe = msg.senderRole === 'guest';
                return (
                  <div
                    key={msg.id}
                    className={`max-w-[75%] rounded p-4 flex flex-col gap-1 ${
                      isMe
                        ? 'self-end bg-light-primary text-light-on-primary'
                        : 'self-start bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    <p className="font-body text-body-md">{msg.text}</p>
                    <span
                      className={`font-mono text-mono-sm self-end ${
                        isMe ? 'opacity-80' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Message Composer */}
            <form
              onSubmit={handleSend}
              className="p-4 border-t border-light-outline-variant bg-light-surface-container-lowest flex items-center gap-gutter-sm"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Write a message to ${activeThread.hostName.split(' ')[0]}...`}
                className="flex-1 px-4 py-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-gutter-sm px-5 py-2.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  send
                </span>
                <span>Send</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="lg:col-span-8 flex items-center justify-center p-8 text-light-on-surface-variant font-body text-body-md">
            Select a conversation to view messages.
          </div>
        )}
      </section>
    </div>
  );
};
