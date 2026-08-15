/**
 * useChat — Manages chat state and message history.
 * Currently uses mock responses (Phase 1). 
 * Will be wired to AIProvider in Phase 4.
 */
import { useState, useCallback } from 'react';
import type { Message, ChatSession } from '@/types';
import { agent } from "@/agents/akira-agent";
const akiraTriggers = [
  "analyze",
  "scan",
  "recon",
  "reconnaissance",
  "enumerate",
  "discover",
  "inspect",
  "audit",
  "assess",
  "fingerprint",
  "osint",
  "cve",
  "vulnerability",
  "payload",
  "forensics",
  "subdomain",
  "ports",
  "services"
];

function shouldUseAkiraCore(message: string): boolean {
  const text = message.toLowerCase();

  return akiraTriggers.some(trigger =>
    text.includes(trigger)
  );
}
export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  const sendMessage = useCallback(async (content: string, labsEnabled: boolean) => {
    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);
    console.log("STEP 1 - sendMessage called");
try {

let response: string;

if (shouldUseAkiraCore(content)) {
  console.log("Routing to Akira Core");
  response = await agent.chat([userMsg], labsEnabled);
} else {
  console.log("Routing to normal AI");
  response = await agent.chat([userMsg], labsEnabled);
}

  const assistantMsg: Message = {
    id: crypto.randomUUID(),
    role: 'assistant',
    content: response,
    timestamp: Date.now(),
  };

  setMessages(prev => [...prev, assistantMsg]);
  console.log("STEP 3 - assistant message added");
} catch (error) {
  const assistantMsg: Message = {
    id: crypto.randomUUID(),
    role: 'assistant',
    content: `Error: ${error}`,
    timestamp: Date.now(),
  };

  setMessages(prev => [...prev, assistantMsg]);
} finally {
  setIsTyping(false);
}
  }, []);

  const newSession = useCallback(() => {
    if (messages.length > 0) {
      const session: ChatSession = {
        id: crypto.randomUUID(),
        title: messages[0].content.slice(0, 40) + (messages[0].content.length > 40 ? '...' : ''),
        messages: [...messages],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setSessions(prev => [...prev, session]);
    }
    setMessages([]);
    setCurrentSessionId(crypto.randomUUID());
  }, [messages]);

  return {
    messages,
    isTyping,
    sessions,
    currentSessionId,
    sendMessage,
    newSession,
  };
}

