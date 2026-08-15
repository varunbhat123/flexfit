"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

export function AIAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "👋 Hi! I'm your FlexFit AI Assistant. How can I help you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [fromDate] = useState(() => new Date().toISOString());
  const { data: user } = trpc.auth.me.useQuery();
  const { data: profile } = trpc.members.profile.useQuery(undefined, { enabled: !!user });
  const { data: classes } = trpc.classes.list.useQuery({ from: fromDate });

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setIsTyping(true);

    setTimeout(() => {
      let aiText = "";
      const q = query.toLowerCase();

      // Greetings
      if (q === "hi" || q === "hello" || q === "hey" || q.startsWith("hi ") || q.startsWith("hello ")) {
        aiText = `Hello${user ? ` ${user.name.split(" ")[0]}` : ""}! 👋 How can I help you with your fitness journey today? You can ask about class recommendations, booking a spot, checking your credits, or studio store products!`;
      }
      // Booking Help / Yes Affirmations
      else if (
        q === "yes" ||
        q.includes("help booking") ||
        q.includes("need to book") ||
        q.includes("how to book") ||
        q.includes("book a spot") ||
        q.includes("book class") ||
        q === "yes please"
      ) {
        if (classes && classes.length > 0) {
          const available = classes.filter((c) => !c.full).slice(0, 3);
          const classList = available
            .map((c) => `• **${c.name}** (${c.room}, ${c.creditCost} credit)`)
            .join("\n");
          aiText = `Awesome! Here are top upcoming classes available right now:\n\n${classList}\n\nHead over to the **Schedule** page to click **🎯 Select Spot** or **Quick Book**!`;
        } else {
          aiText = "To book a class, simply visit the **Schedule** tab in the top navigation, pick your preferred class and bike/mat spot, and click **Book**!";
        }
      }
      // Class recommendations
      else if (q.includes("recommend") || q.includes("suggest") || q.includes("what class")) {
        if (classes && classes.length > 0) {
          const top2 = classes.slice(0, 2).map((c) => `**${c.name}** in ${c.room}`).join(" and ");
          aiText = `Based on current popularity, I recommend ${top2}! You can reserve your exact mat/bike position during booking.`;
        } else {
          aiText = "I recommend **Sunrise Yoga** for flexibility, **HIIT Circuit** for intense cardio, or **Spin 45** for leg endurance!";
        }
      }
      // Yoga / Stretching
      else if (q.includes("yoga") || q.includes("flexibility") || q.includes("stretch")) {
        aiText = "Our **Sunrise Yoga** and **Power Vinyasa** classes in Studio A are fantastic for improving mobility and relieving stress. Equipment and mats are provided!";
      }
      // HIIT / Weight Loss
      else if (q.includes("hiit") || q.includes("weight loss") || q.includes("fat") || q.includes("cardio") || q.includes("burn")) {
        aiText = "For maximum calorie burn, check out **HIIT Circuit** in Studio B (~500 kcal/hr) or **Spin 45** in the Spin Room!";
      }
      // Credits & Membership
      else if (q.includes("credit") || q.includes("balance") || q.includes("membership") || q.includes("plan")) {
        if (profile?.membership) {
          const credits = profile.membership.creditsRemaining >= 999 ? "Unlimited" : profile.membership.creditsRemaining;
          aiText = `You are on the **${profile.membership.planName}** plan with **${credits}** credits remaining!`;
        } else {
          aiText = "You can view and purchase active membership plans anytime on the Plans page or Dashboard!";
        }
      }
      // Reschedule & Cancellation
      else if (q.includes("reschedule") || q.includes("cancel")) {
        aiText = "You can reschedule or cancel any booking directly from **My Bookings** on your Dashboard. Free cancellation is allowed up to 4-12 hours before class start!";
      }
      // Studio Hours & Location
      else if (q.includes("hour") || q.includes("time") || q.includes("open") || q.includes("location") || q.includes("where")) {
        aiText = "FlexFit Studio is open daily from **6:00 AM to 10:00 PM**. We are located on Floor 4, Studio Tower!";
      }
      // Trainers
      else if (q.includes("trainer") || q.includes("instructor") || q.includes("coach") || q.includes("arjun") || q.includes("sana") || q.includes("dmitri")) {
        aiText = "Our top studio trainers include **Arjun Mehta** (Yoga & Strength), **Sana Kapoor** (HIIT & Spin), and **Dmitri Volkov** (Boxing)!";
      }
      // Store & Products
      else if (q.includes("store") || q.includes("shake") || q.includes("towel") || q.includes("buy") || q.includes("shop")) {
        aiText = "You can grab protein shakes, gym towels, hydration drinks, and hoodies in our new **Store** page!";
      }
      // Stats & Gamification
      else if (q.includes("streak") || q.includes("badge") || q.includes("calorie") || q.includes("stat")) {
        aiText = `You have completed **${profile?.classesAttended ?? 0} classes** so far with an active **5-day workout streak 🔥**! Check your Dashboard for full badge progress.`;
      }
      // Conversational Fallback
      else {
        aiText = `I understand! I can help you **Book a class**, **Recommend a workout**, **Check your credits**, or **Browse the studio store**. What would you like to do?`;
      }

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        text: aiText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 450);
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-full border border-[#ccff00] bg-[#12141c] px-5 py-3.5 text-xs font-black text-[#ccff00] shadow-[0_0_25px_rgba(204,255,0,0.25)] transition-all hover:scale-105 hover:bg-[#181b26]"
      >
        <span className="text-base animate-pulse">⚡</span>
        <span>{isOpen ? "Close AI" : "FlexFit AI"}</span>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 z-50 flex h-[500px] w-[360px] flex-col overflow-hidden rounded-3xl border border-[#1e2230] bg-[#090a0f] shadow-2xl sm:w-[400px]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#1e2230] bg-[#12141c] px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ccff00]/10 text-base text-[#ccff00] border border-[#ccff00]/30">
                🤖
              </div>
              <div>
                <h3 className="font-extrabold text-white text-sm">FlexFit AI Coach</h3>
                <p className="text-[10px] text-[#ccff00] font-semibold">● Always Online &bull; Smart Assistant</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-xl border border-[#1e2230] bg-[#181b26] p-1.5 text-slate-400 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs shadow-md ${
                    m.sender === "user"
                      ? "bg-[#ccff00] text-[#090a0f] font-bold rounded-br-none"
                      : "bg-[#12141c] text-slate-200 border border-[#1e2230] rounded-bl-none"
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
                  <span className="mt-1 block text-[9px] opacity-60 text-right">
                    {m.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#1e2230] bg-[#12141c] px-4 py-2.5 text-xs text-slate-400 animate-pulse">
                  AI Coach is typing...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Action Chips */}
          <div className="flex gap-1.5 overflow-x-auto px-4 py-2.5 border-t border-[#1e2230] bg-[#12141c]/60">
            <button
              onClick={() => handleSend("yes need help booking a spot")}
              className="whitespace-nowrap rounded-full border border-[#ccff00]/30 bg-[#ccff00]/10 px-3 py-1 text-[11px] font-bold text-[#ccff00] transition hover:bg-[#ccff00]/20"
            >
              📅 Help Me Book
            </button>
            <button
              onClick={() => handleSend("Recommend a class")}
              className="whitespace-nowrap rounded-full border border-[#1e2230] bg-[#181b26] px-3 py-1 text-[11px] font-bold text-slate-300 transition hover:border-[#ccff00] hover:text-[#ccff00]"
            >
              💡 Recommend Class
            </button>
            <button
              onClick={() => handleSend("Check my credits")}
              className="whitespace-nowrap rounded-full border border-[#1e2230] bg-[#181b26] px-3 py-1 text-[11px] font-bold text-slate-300 transition hover:border-[#ccff00] hover:text-[#ccff00]"
            >
              💳 My Credits
            </button>
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-[#1e2230] p-3 bg-[#12141c]"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI Coach anything..."
              className="flex-1 rounded-xl border border-[#1e2230] bg-[#0d0e14] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#ccff00] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="rounded-xl bg-[#ccff00] px-4 py-2.5 text-xs font-black text-[#090a0f] shadow-sm transition hover:bg-[#b3e600] disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}

