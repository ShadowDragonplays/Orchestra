import React, { useEffect, useState } from 'react';
import { Users, MessageSquare, Clock, ThumbsUp, Cpu, TrendingUp, HelpCircle } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService';
import type { AnalyticsSummary, ChatMetricItem, TokenUsageMetricItem, MostAskedQuestion } from '../../types';

export const AnalyticsDashboard: React.FC = () => {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [chatMetrics, setChatMetrics] = useState<ChatMetricItem[]>([]);
  const [tokenMetrics, setTokenMetrics] = useState<TokenUsageMetricItem[]>([]);
  const [mostAsked, setMostAsked] = useState<MostAskedQuestion[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sumRes, chatRes, tokenRes, askedRes] = await Promise.all([
          analyticsService.getSummary(),
          analyticsService.getChatMetrics(),
          analyticsService.getTokenUsage(),
          analyticsService.getMostAsked(),
        ]);
        setSummary(sumRes);
        setChatMetrics(chatRes);
        setTokenMetrics(tokenRes);
        setMostAsked(askedRes);
      } catch (err) {
        console.error('Failed to load analytics metrics:', err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-100 light:text-slate-900 tracking-tight flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-brand-500" /> Executive Analytics & Metrics
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Real-time metrics for user engagement, token consumption, response latency, feedback satisfaction, and top customer questions.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'Total Users',
            value: summary?.total_users ?? 0,
            sub: `${summary?.active_users_24h ?? 0} active in 24h`,
            icon: Users,
            color: 'text-blue-400',
          },
          {
            title: 'Total Conversations',
            value: summary?.total_conversations ?? 0,
            sub: `${summary?.total_messages ?? 0} total messages`,
            icon: MessageSquare,
            color: 'text-brand-400',
          },
          {
            title: 'Avg Response Latency',
            value: `${summary?.average_response_time_ms ?? 0} ms`,
            sub: 'Streaming token latency',
            icon: Clock,
            color: 'text-amber-400',
          },
          {
            title: 'Feedback Satisfaction',
            value: `${summary?.feedback_satisfaction_percentage ?? 0}%`,
            sub: 'Thumbs up rating ratio',
            icon: ThumbsUp,
            color: 'text-emerald-400',
          },
        ].map((card, idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-slate-900/80 light:bg-white border border-slate-800 light:border-slate-300 p-5 shadow-xl transition-all hover:scale-[1.02]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">{card.title}</span>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
            <div className="mt-3 text-2xl font-bold text-slate-100 light:text-slate-900">{card.value}</div>
            <p className="mt-1 text-[11px] text-slate-500">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-slate-900/80 light:bg-white border border-slate-800 light:border-slate-300 p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200 light:text-slate-900 flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-brand-400" /> Conversation Volume Trend (7 Days)
          </h3>

          <div className="h-48 flex items-end justify-between gap-3 pt-6 px-2">
            {chatMetrics.map((item, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="w-full bg-slate-800/80 light:bg-slate-200 rounded-t-lg relative flex items-end justify-center overflow-hidden h-36">
                  <div
                    style={{ height: `${Math.min(100, item.chat_count * 4)}%` }}
                    className="w-full bg-gradient-to-t from-brand-700 to-brand-500 rounded-t-lg transition-all group-hover:brightness-125"
                  />
                </div>
                <span className="text-[10px] font-semibold text-slate-400">{item.date}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/80 light:bg-white border border-slate-800 light:border-slate-300 p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200 light:text-slate-900 flex items-center gap-2">
            <Cpu className="h-4 w-4 text-indigo-400" /> Token Consumption Trend (7 Days)
          </h3>

          <div className="h-48 flex items-end justify-between gap-3 pt-6 px-2">
            {tokenMetrics.map((item, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="w-full bg-slate-800/80 light:bg-slate-200 rounded-t-lg relative flex items-end justify-center overflow-hidden h-36">
                  <div
                    style={{ height: `${Math.min(100, (item.total_tokens / 5000) * 100)}%` }}
                    className="w-full bg-gradient-to-t from-indigo-700 to-purple-500 rounded-t-lg transition-all group-hover:brightness-125"
                  />
                </div>
                <span className="text-[10px] font-semibold text-slate-400">{item.date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900/80 light:bg-white border border-slate-800 light:border-slate-300 overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-800 light:border-slate-200">
          <h3 className="text-sm font-bold text-slate-200 light:text-slate-900 flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-amber-400" /> Most Frequently Asked Customer Queries
          </h3>
        </div>

        <div className="divide-y divide-slate-800/60 light:divide-slate-200 text-xs">
          {mostAsked.map((item, idx) => (
            <div key={idx} className="px-6 py-3.5 flex items-center justify-between hover:bg-slate-800/30 light:hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-800 text-slate-300 font-bold text-[10px]">
                  #{idx + 1}
                </span>
                <span className="font-semibold text-slate-200 light:text-slate-900">{item.question}</span>
              </div>

              <div className="flex items-center gap-4">
                <span className="rounded bg-brand-500/20 text-brand-300 light:text-brand-800 px-2 py-0.5 font-medium text-[10px]">
                  {item.category}
                </span>
                <span className="font-bold text-slate-300 light:text-slate-700">{item.count} queries</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
