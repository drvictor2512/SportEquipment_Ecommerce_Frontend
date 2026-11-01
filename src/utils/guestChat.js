export const GUEST_CHAT_KEY = 'apex_guest_chat';
export function readGuestChat() {
  try {
    const value = JSON.parse(localStorage.getItem(GUEST_CHAT_KEY));
    return Array.isArray(value) ? value.filter(turn => turn && ['USER', 'ASSISTANT'].includes(turn.sender)
      && typeof turn.message === 'string' && turn.message.trim()).slice(-80) : [];
  } catch { return []; }
}
export function saveGuestChat(messages) { localStorage.setItem(GUEST_CHAT_KEY, JSON.stringify(messages.slice(-80))); }
export function guestChatContext(messages) {
  return messages.filter(turn => ['USER', 'ASSISTANT'].includes(turn.sender) && turn.message?.trim())
    .slice(-8).map(turn => ({ role: turn.sender, content: turn.message.slice(0, 4000) }));
}
