import React, { useEffect } from 'react';
import { MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types/store';
import {
  buildCartOrderMessage,
  buildWhatsAppUrl,
  calculateCartSubtotal,
  formatNaira,
} from '../utils/commerce';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  whatsappNumber: string;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  whatsappNumber,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = calculateCartSubtotal(items);
  const waUrl = buildWhatsAppUrl(whatsappNumber, buildCartOrderMessage(items));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0D0D0D]/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={onClose}
    >
      <div
        className="drawer-enter w-full max-w-md bg-[#F5F2EB]/92 backdrop-blur-2xl text-[#0D0D0D] h-full flex flex-col rounded-l-[28px] border-l border-white/80 shadow-[inset_1px_0_0_rgba(255,255,255,0.9),-20px_0_60px_-20px_rgba(0,0,0,0.4)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer header */}
        <div className="px-6 py-5 border-b border-[#0D0D0D]/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold uppercase leading-none">
              Your Bag
            </h2>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/60 mt-1 tabular-nums">
              {items.reduce((sum, i) => sum + i.quantity, 0)} item(s) selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="glass-btn-soft w-10 h-10 rounded-[12px] flex items-center justify-center bg-white/60 border border-[#0D0D0D]/12 hover:bg-[#0D0D0D] hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="font-display text-3xl font-bold uppercase text-[#0D0D0D]/40 mb-2">
                Bag is empty
              </p>
              <p className="text-sm text-[#0D0D0D]/65 max-w-xs mb-6">
                Add pieces from the catalog to send one clean WhatsApp order message directly to our team.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="glass-btn-soft glass-sheen rounded-[14px] px-6 py-3 bg-[#0D0D0D] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E83D1F]"
              >
                Continue Browsing
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.key} className="glass-light rounded-[20px] p-3 flex gap-3.5">
                  <div className="w-20 h-24 rounded-[12px] bg-[#EAE4D7] shrink-0 overflow-hidden">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold leading-snug line-clamp-2">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.name} from bag`}
                          className="text-[#0D0D0D]/45 hover:text-[#E83D1F] transition-colors p-1 rounded-[8px] shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#0D0D0D]/60 mt-1">
                        Size {item.size}
                        {item.color ? ` · ${item.color}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3">
                      <div className="inline-flex items-center rounded-[12px] border border-[#0D0D0D]/14 bg-white/80 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#0D0D0D] hover:text-white transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#0D0D0D] hover:text-white transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        {formatNaira(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer checkout via WhatsApp */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-white/80 bg-white/75 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-[#0D0D0D]/60">
                Subtotal
              </span>
              <span className="font-mono text-xl font-semibold tabular-nums">
                {formatNaira(subtotal)}
              </span>
            </div>
            <p className="text-xs text-[#0D0D0D]/60 mb-4">
              No upfront card payment required. Confirm availability & delivery fee directly via WhatsApp.
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-btn-soft glass-sheen glass-accent w-full rounded-[14px] inline-flex items-center justify-center gap-2.5 text-white py-3.5 px-5 text-xs font-bold uppercase tracking-[0.14em] hover:brightness-110"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send Order to WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={onClearCart}
              className="w-full mt-2.5 py-2 text-[11px] font-mono uppercase tracking-[0.12em] text-[#0D0D0D]/50 hover:text-[#E83D1F] transition-colors"
            >
              Clear Bag
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
