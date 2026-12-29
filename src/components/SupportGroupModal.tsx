import React, { useState } from 'react';
import { 
  X, 
  Send, 
  Users, 
  Mail, 
  ExternalLink, 
  CheckCircle2, 
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

interface SupportGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
}

export const SupportGroupModal: React.FC<SupportGroupModalProps> = ({
  isOpen,
  onClose,
  onOpenAuth
}) => {
  const { groupMessages, sendGroupMessage, currentUser, settings, inviteUserToGroup } = useMarketplace();
  const [inputText, setInputText] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteSent, setInviteSent] = useState(false);
  const [activeChannel, setActiveChannel] = useState<'all' | 'satellite' | 'stays' | 'rides' | 'sellers'>('all');

  const filteredMessages = groupMessages.filter((msg) => {
    if (activeChannel === 'all') return true;
    const badge = msg.roleBadge?.toLowerCase() || '';
    const text = msg.message?.toLowerCase() || '';
    if (activeChannel === 'satellite') {
      return badge.includes('technician') || badge.includes('satellite') || text.includes('dstv') || text.includes('dish') || text.includes('antenna') || msg.isOfficial;
    }
    if (activeChannel === 'stays') {
      return badge.includes('host') || badge.includes('apartment') || text.includes('short-let') || text.includes('rent') || text.includes('property') || msg.isOfficial;
    }
    if (activeChannel === 'rides') {
      return badge.includes('driver') || badge.includes('rider') || text.includes('ride') || text.includes('cab') || text.includes('dispatch') || msg.isOfficial;
    }
    if (activeChannel === 'sellers') {
      return badge.includes('seller') || badge.includes('merchant') || text.includes('product') || text.includes('payscrow') || msg.isOfficial;
    }
    return true;
  });

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    if (!inputText.trim()) return;
    sendGroupMessage(inputText);
    setInputText('');
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    inviteUserToGroup(inviteEmail);
    setInviteSent(true);
    setTimeout(() => {
      setInviteSent(false);
      setShowInviteModal(false);
      setInviteEmail('');
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[640px] max-h-[92vh] border border-slate-200 dark:border-slate-800">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#071b49] via-[#7c3aed] to-[#f97316] text-white p-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center border border-white/30">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base tracking-tight leading-tight">GlobalBizMart Support Community</h3>
                <span className="bg-emerald-500/30 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-400/40">
                  Live Chat
                </span>
              </div>
              <p className="text-xs text-slate-200">
                {groupMessages.length + 180} members · Buyers, Sellers, Technicians, Hosts & Drivers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (!currentUser) {
                  onOpenAuth();
                  return;
                }
                setShowInviteModal(true);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-semibold flex items-center gap-1 transition"
              title="Invite users by email"
            >
              <Mail className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Invite</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/20 transition text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Telegram Banner Notice */}
        <div className="bg-blue-50 dark:bg-slate-800/80 px-4 py-2.5 border-b border-blue-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span>Prefer Telegram? Join our official third-party Telegram Community Group.</span>
          </div>
          <a
            href={settings.telegramGroupLink}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-[#229ED9] hover:underline font-bold text-xs"
          >
            Open Telegram <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Channel Selection Strip */}
        <div className="bg-slate-100 dark:bg-slate-800/90 px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto text-[11px] font-semibold">
          <button
            onClick={() => setActiveChannel('all')}
            className={`px-2.5 py-1 rounded-full whitespace-nowrap transition ${
              activeChannel === 'all'
                ? 'bg-[#071b49] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
            }`}
          >
            💬 All Discussions
          </button>
          <button
            onClick={() => setActiveChannel('satellite')}
            className={`px-2.5 py-1 rounded-full whitespace-nowrap transition ${
              activeChannel === 'satellite'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
            }`}
          >
            📡 Satellite &amp; TV Techs
          </button>
          <button
            onClick={() => setActiveChannel('stays')}
            className={`px-2.5 py-1 rounded-full whitespace-nowrap transition ${
              activeChannel === 'stays'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
            }`}
          >
            🏡 Short-Lets &amp; Rentals
          </button>
          <button
            onClick={() => setActiveChannel('rides')}
            className={`px-2.5 py-1 rounded-full whitespace-nowrap transition ${
              activeChannel === 'rides'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
            }`}
          >
            🚗 Logistics &amp; Rides
          </button>
          <button
            onClick={() => setActiveChannel('sellers')}
            className={`px-2.5 py-1 rounded-full whitespace-nowrap transition ${
              activeChannel === 'sellers'
                ? 'bg-orange-500 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
            }`}
          >
            🛍️ Merchants &amp; Sellers
          </button>
        </div>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50 dark:bg-slate-950/40">
          <div className="text-center my-2">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-800">
              Community rules: Be respectful · No unsolicited spam · PayScrow Escrow required for all transactions
            </span>
          </div>

          {filteredMessages.map((msg) => {
            const isMe = currentUser && currentUser.id === msg.userId;
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <img
                  src={msg.userAvatar}
                  alt={msg.userName}
                  className="w-8 h-8 rounded-full object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                />
                <div className={`max-w-[80%] rounded-2xl p-3 shadow-sm text-xs ${
                  isMe 
                    ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-tr-none'
                    : msg.isOfficial
                    ? 'bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-slate-900 dark:text-slate-100 rounded-tl-none'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-tl-none'
                }`}>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className={`font-bold ${isMe ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                      {msg.userName}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                      isMe 
                        ? 'bg-white/20 text-white' 
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                    }`}>
                      {msg.roleBadge}
                    </span>
                  </div>
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                  <span className={`block text-[10px] mt-1 text-right ${isMe ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
          {currentUser ? (
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Write a message to the GlobalBizMart community..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs border border-transparent focus:border-orange-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white transition shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs">
              <span className="text-slate-600 dark:text-slate-300">
                You must be logged in to participate in the community chat.
              </span>
              <button
                onClick={onOpenAuth}
                className="px-3 py-1.5 rounded-lg bg-orange-500 text-white font-bold hover:bg-orange-600 transition"
              >
                Sign In to Chat
              </button>
            </div>
          )}
        </div>

        {/* Invite User Modal Overlay */}
        {showInviteModal && (
          <div className="absolute inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Mail className="w-4 h-4 text-purple-600" />
                  Invite Colleague or Client
                </h4>
                <button
                  onClick={() => setShowInviteModal(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {inviteSent ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 animate-bounce" />
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Invitation Dispatched!</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">An invitation email has been sent with a direct link to join this group.</p>
                </div>
              ) : (
                <form onSubmit={handleInvite} className="mt-4 space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Enter the email address of the person you want to invite to GlobalBizMart Community Support Group.
                  </p>
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="e.g. partner@example.com"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowInviteModal(false)}
                      className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:underline"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-bold rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition"
                    >
                      Send Invitation
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
