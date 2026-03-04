import React, { useState } from 'react';
import { ChevronDown, TrendingDown, AlertCircle, CheckCircle, BarChart3, Zap } from 'lucide-react';

export default function NotificationAgentPrototype() {
  const [agentMode, setAgentMode] = useState('idle'); // idle, discovering, analyzing, recommending
  const [selectedType, setSelectedType] = useState(null);
  const [expandedRecommendation, setExpandedRecommendation] = useState(null);

  // Mock user data
  const userPatterns = {
    'Approval Pending': {
      total: 47,
      channels: {
        email: { received: 18, opened: 17, avgResponseMin: 126, deviceSplit: { desktop: 68, mobile: 32 } },
        inApp: { received: 19, opened: 19, avgResponseMin: 108, deviceSplit: { desktop: 70, mobile: 30 } },
        teams: { received: 10, opened: 2, avgResponseMin: null, deviceSplit: { desktop: 80, mobile: 20 } },
      },
      openRates: { email: 94, inApp: 100, teams: 20 },
    },
    'Review Assigned': {
      total: 32,
      channels: {
        email: { received: 32, opened: 28, avgResponseMin: 240, deviceSplit: { desktop: 90, mobile: 10 } },
        inApp: { received: 32, opened: 18, avgResponseMin: 340, deviceSplit: { desktop: 95, mobile: 5 } },
        teams: { received: 0, opened: 0, avgResponseMin: null, deviceSplit: null },
      },
      openRates: { email: 88, inApp: 56, teams: 0 },
    },
    'Status Update': {
      total: 156,
      channels: {
        email: { received: 156, opened: 42, avgResponseMin: null, deviceSplit: { desktop: 100, mobile: 0 } },
        inApp: { received: 0, opened: 0, avgResponseMin: null, deviceSplit: null },
        teams: { received: 0, opened: 0, avgResponseMin: null, deviceSplit: null },
      },
      openRates: { email: 27, inApp: 0, teams: 0 },
    },
  };

  const recommendations = {
    'Approval Pending': {
      action: 'Remove Teams',
      priority: 'high',
      reason: "You're 5x more likely to open Approval notifications via In-app (100%) vs Teams (20%). Average response time is 18 minutes faster via in-app.",
      risk: 'Low—you have Email as backup for offline hours',
      channels: ['email', 'inApp'],
    },
    'Review Assigned': {
      action: 'Reduce to Email only',
      priority: 'high',
      reason: 'Email has 88% open rate. In-app has only 56% (likely getting dismissed). You open email 4.2x faster.',
      risk: 'Medium—you occasionally use In-app. Monitor for 7 days before removing entirely.',
      channels: ['email'],
    },
    'Status Update': {
      action: 'Consider adding Teams or Slack for team visibility',
      priority: 'medium',
      reason: 'You receive 156 status updates but only open 27% via email. This suggests overwhelming volume or poor content fit. Team channel might provide better context and reduce individual email load.',
      risk: 'Requires testing—start with Slack and monitor adoption',
      channels: ['email', 'slack'],
    },
  };

  const handleStartAnalysis = () => {
    setAgentMode('discovering');
  };

  const handleSelectNotificationType = (type) => {
    setSelectedType(type);
    setAgentMode('analyzing');
    setTimeout(() => setAgentMode('recommending'), 800);
  };

  const MetricBadge = ({ label, value, unit, isGood }) => (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900/50 border border-slate-700">
      <span className="text-xs text-slate-400">{label}</span>
      <span className={`font-semibold ${isGood ? 'text-emerald-400' : 'text-amber-400'}`}>
        {value}{unit}
      </span>
    </div>
  );

  const ChannelOpenRateBar = ({ type, channel, openRate }) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="capitalize text-slate-300">{channel}</span>
        <span className={`font-semibold ${openRate > 80 ? 'text-emerald-400' : openRate > 50 ? 'text-amber-400' : 'text-red-400'}`}>
          {openRate}%
        </span>
      </div>
      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all ${
            openRate > 80 ? 'bg-emerald-500' : openRate > 50 ? 'bg-amber-500' : 'bg-red-500'
          }`}
          style={{ width: `${openRate}%` }}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Notification Optimizer</h1>
          <p className="text-slate-400">AI-guided analysis of your notification patterns & recommendations</p>
        </div>

        {/* Initial State */}
        {agentMode === 'idle' && (
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-lg p-8 text-center">
            <Zap className="w-16 h-16 text-blue-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Ready to optimize?</h2>
            <p className="text-slate-300 mb-6 max-w-md mx-auto">
              I'll analyze your notification patterns from the last 30 days and recommend changes to reduce noise while keeping you informed.
            </p>
            <button
              onClick={handleStartAnalysis}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
            >
              Start Analysis
            </button>
          </div>
        )}

        {/* Discovery Phase */}
        {agentMode === 'discovering' && (
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-lg p-8 space-y-6">
            <h2 className="text-2xl font-bold text-white">Which notification type would you like to optimize?</h2>
            
            <div className="space-y-3">
              {Object.keys(userPatterns).map((type) => (
                <button
                  key={type}
                  onClick={() => handleSelectNotificationType(type)}
                  className="w-full text-left p-4 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 rounded-lg transition-colors group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors">{type}</h3>
                      <p className="text-sm text-slate-400">{userPatterns[type].total} notifications in last 30 days</p>
                    </div>
                    <ChevronDown className="text-slate-500 group-hover:text-blue-400 transition-colors" />
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-700">
              <button
                onClick={() => setAgentMode('idle')}
                className="text-slate-400 hover:text-slate-300 text-sm transition-colors"
              >
                ← Back
              </button>
            </div>
          </div>
        )}

        {/* Analysis Phase */}
        {agentMode === 'analyzing' && selectedType && (
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-lg p-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
              <p className="text-slate-300">Analyzing your {selectedType} patterns...</p>
            </div>
          </div>
        )}

        {/* Recommendation Phase */}
        {agentMode === 'recommending' && selectedType && (
          <div className="space-y-6">
            {/* Pattern Analysis */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-lg p-8 space-y-6">
              <h2 className="text-2xl font-bold text-white">Your {selectedType} Pattern</h2>

              {/* Key Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <MetricBadge label="Total" value={userPatterns[selectedType].total} unit=" received" isGood={true} />
                <MetricBadge 
                  label="Most Used Channel" 
                  value={['email', 'inApp', 'teams'].reduce((max, ch) => 
                    userPatterns[selectedType].channels[ch].opened > userPatterns[selectedType].channels[max].opened ? ch : max
                  )} 
                  unit="" 
                  isGood={true} 
                />
                <MetricBadge 
                  label="Avg Response Time" 
                  value={Math.round(['email', 'inApp', 'teams'].reduce((sum, ch) => {
                    const resp = userPatterns[selectedType].channels[ch].avgResponseMin;
                    return resp ? sum + resp : sum;
                  }, 0) / ['email', 'inApp', 'teams'].filter(ch => userPatterns[selectedType].channels[ch].avgResponseMin).length)} 
                  unit=" min" 
                  isGood={true} 
                />
              </div>

              {/* Channel Performance */}
              <div className="space-y-4">
                <h3 className="font-semibold text-white">Channel Open Rates</h3>
                <div className="space-y-3">
                  {['email', 'inApp', 'teams'].filter(ch => userPatterns[selectedType].channels[ch].received > 0).map((channel) => (
                    <ChannelOpenRateBar
                      key={channel}
                      type={selectedType}
                      channel={channel}
                      openRate={userPatterns[selectedType].openRates[channel]}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Recommendation Card */}
            <div className={`bg-gradient-to-br border rounded-lg p-8 space-y-4 ${
              recommendations[selectedType].priority === 'high'
                ? 'from-red-950/30 to-red-900/20 border-red-700'
                : 'from-amber-950/30 to-amber-900/20 border-amber-700'
            }`}>
              <div className="flex items-start gap-4">
                {recommendations[selectedType].priority === 'high' ? (
                  <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                ) : (
                  <BarChart3 className="w-6 h-6 text-amber-400 flex-shrink-0 mt-1" />
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">
                    {recommendations[selectedType].action}
                  </h3>
                  <p className="text-slate-300 mb-4">{recommendations[selectedType].reason}</p>
                  
                  <div className="space-y-3 mb-4">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-emerald-300">Why This Helps</p>
                        <p className="text-sm text-slate-400">Channels you rarely open are deleted faster, reducing cognitive load</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-amber-300">Risk Level: {recommendations[selectedType].risk.split('—')[0]}</p>
                        <p className="text-sm text-slate-400">{recommendations[selectedType].risk.split('—')[1]}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900/50 rounded border border-slate-700 p-3 mb-4">
                    <p className="text-xs text-slate-400 font-semibold mb-1">RECOMMENDED CHANNELS</p>
                    <div className="flex gap-2">
                      {recommendations[selectedType].channels.map((ch) => (
                        <span key={ch} className="px-2 py-1 bg-blue-600/30 text-blue-300 rounded text-xs font-semibold capitalize">
                          {ch === 'inApp' ? 'In-app' : ch.charAt(0).toUpperCase() + ch.slice(1)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded font-semibold transition-colors">
                    Apply to Settings
                  </button>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 space-y-3">
              <h3 className="font-semibold text-white">Next Steps</h3>
              <ol className="space-y-2 text-sm text-slate-300">
                <li className="flex gap-3">
                  <span className="font-bold text-blue-400">1.</span>
                  <span>Review the recommendation above and click "Apply to Settings" if you agree</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-400">2.</span>
                  <span>Go back and analyze other notification types (only 2 more to review)</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-400">3.</span>
                  <span>Monitor your new settings for 7 days—we'll check if they're working</span>
                </li>
              </ol>
            </div>

            {/* Back Button */}
            <button
              onClick={() => {
                setAgentMode('discovering');
                setSelectedType(null);
              }}
              className="text-slate-400 hover:text-slate-300 text-sm transition-colors"
            >
              ← Analyze another notification type
            </button>
          </div>
        )}
      </div>
    </div>
  );
}