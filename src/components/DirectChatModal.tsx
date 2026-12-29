import React, { useState } from 'react';
import { X, Send, ShieldCheck, User } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';

interface DirectChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUser: {
    id: string;
    name: string;
    avatar?: string;
    role?: string;
  } | null;
  itemContext?: {
    type: 'product' | 'service' | 'stay' | 'real_estate' | 'ride';
    id: string;
    title: string;
    price?: number;
    image?: string;
  };
  onOpenAuth: () => void;
}

export const DirectChatModal: React.FC<DirectChatModalProps> = ({
  isOpen,
  onClose,
  targetUser,
  itemContext,
  onOpenAuth
}) => {
  const { directMessages, sendDirectMessage, currentUser } = useMarketplace();
  const [inputText, setInputText] = useState('');

  if (!isOpen || !targetUser) return null;

  const currentUserId = currentUser ? currentUser.id : 'guest_shopper';
  const conversationId = [currentUserId, targetUser.id].sort().join('_');
  const chatMessages = directMessages.filter((m) => m.conversationId === conversationId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    if (!inputText.trim()) return;
    sendDirectMessage(targetUser.id, inputText, itemContext);
    setInputText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[580px] max-h-[90vh] border border-slate-200 dark:border-slate-800">
        
        {/* Header */}
        <div className="p-3.5 bg-[#071b49] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={targetUser.avatar || '/icon.svg'}
                alt={targetUser.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-orange-500"
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-[#071b49] rounded-full" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-white">{targetUser.name}</h4>
              <p className="text-[11px] text-slate-300">
                {targetUser.role || 'Verified Marketplace Merchant'} · Active Now
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item Context Ribbon */}
        {itemContext && (
          <div className="bg-slate-100 dark:bg-slate-800 p-2.5 px-4 flex items-center gap-3 border-b border-slate-200 dark:border-slate-700">
            {itemContext.image && (
              <img
                src={itemContext.image}
                alt={itemContext.title}
                className="w-10 h-10 rounded-lg object-cover bg-white shrink-0"
              />
            )}
            <div className="flex-1 min-w-0 text-xs">
              <p className="font-bold text-slate-900 dark:text-white truncate">{itemContext.title}</p>
              {itemContext.price !== undefined && (
                <p className="text-[11px] font-extrabold text-orange-600 dark:text-orange-400 tabular-nums">
                  ₦{itemContext.price.toLocaleString()}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
              <ShieldCheck className="w-3 h-3" /> PayScrow Escrow
            </div>
          </div>
        )}

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-slate-950/40">
          <div className="text-center text-[10px] text-slate-400 dark:text-slate-500 my-1">
            Always finalize purchases through GlobalBizMart PayScrow to guarantee your funds.
          </div>

          {chatMessages.length === 0 ? (
            <div className="text-center py-10">
              <User className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Send a message to inquire about price, specifications, delivery, or inspection.
              </p>
            </div>
          ) : (
            chatMessages.map((m) => {
              const isMine = currentUser && m.senderId === currentUser.id;
              return (
                <div
                  key={m.id}
                  className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-xs shadow-sm ${
                      isMine
                        ? 'bg-orange-500 text-white rounded-tr-none'
                        : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tl-none'
                    }`}
                  >
                    <p className="leading-relaxed">{m.message}</p>
                    <span className={`block text-[10px] mt-1 text-right ${isMine ? 'text-white/80' : 'text-slate-400'}`}>
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
          {currentUser ? (
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-4 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-transparent focus:border-orange-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white transition shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs">
              <span className="text-slate-600 dark:text-slate-300">
                Sign in to send protected messages.
              </span>
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold transition shrink-0"
              >
                Sign In / Register
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
