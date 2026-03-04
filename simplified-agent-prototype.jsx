import React, { useState } from 'react';
import { ChevronRight, HelpCircle, Info, X } from 'lucide-react';

export default function SimplifiedNotificationAgent() {
  const [mode, setMode] = useState('home'); // home, search, guide, decision
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});

  const notificationTypes = [
    'Approvals',
    'Reviews',
    'Assignments',
    'Status Updates',
    'Alerts',
    'Milestones'
  ];

  const channelGuides = {
    'Approvals': {
      description: 'Notifications requiring your signature or decision',
      channels: {
        email: {
          pros: ['Permanent record (searchable later)', 'Works when offline', 'Formal/traceable'],
          cons: ['Can get lost in inbox', 'Slow to act', 'Might not see for hours']
        },
        inApp: {
          pros: ['See immediately when you log in', 'Easy to approve/reject', 'Doesn\'t clutter email'],
          cons: ['Only see if you\'re in GEP', 'Not available offline', 'No record after 30 days']
        },
        teams: {
          pros: ['Team context and visibility', 'Others see you approved it', 'Immediate alert'],
          cons: ['Easy to lose in chat thread', 'Searchable history (risky for sensitive)', 'Might get buried']
        },
        slack: {
          pros: ['Team-visible', 'Immediate alert', 'Good team context'],
          cons: ['Same as Teams - searchable, might get buried', 'Duplicate if using Teams']
        },
        push: {
          pros: ['See it anywhere on mobile', 'Can\'t ignore', 'Immediate interrupt'],
          cons: ['Interrupts you', 'Requires phone notifications', 'Only if very urgent']
        }
      },
      guideQuestions: [
        {
          q: 'Do you need to act immediately, or is it okay when you log in?',
          context: 'Immediate → Email + Push. Can wait → Email + In-App.'
        },
        {
          q: 'Is this sensitive information?',
          context: 'Yes → Email + In-App only. No → Teams/Slack is fine.'
        },
        {
          q: 'Does your team need to know you approved it?',
          context: 'Yes → Add Teams. No → Email + In-App is enough.'
        }
      ],
      recommended: 'Email + In-App',
      recommendedWhy: 'Email gives permanent record. In-App lets you act immediately. Together they cover offline + online.'
    },
    'Reviews': {
      description: 'Notifications requesting your feedback or input',
      channels: {
        email: {
          pros: ['You get full context in one email', 'Permanent record', 'Time to read carefully'],
          cons: ['Easy to forget about', 'Slow response time']
        },
        inApp: {
          pros: ['See it when you log in', 'Easy to dismiss without reading'],
          cons: ['Might miss it', 'Limited context in notification']
        },
        teams: {
          pros: ['Team aware', 'Can collaborate in thread'],
          cons: ['Context gets lost', 'Searchable history', 'Might miss it in busy channel']
        }
      },
      guideQuestions: [
        {
          q: 'Do you need time to think/review, or should it be quick feedback?',
          context: 'Quick → In-App. Thoughtful → Email.'
        },
        {
          q: 'Is detailed context important?',
          context: 'Yes → Email. No → In-App is fine.'
        }
      ],
      recommended: 'Email (+ In-App if you want to see it first)',
      recommendedWhy: 'Reviews need time and context. Email is better than chat for detailed feedback.'
    },
    'Status Updates': {
      description: 'Informational notifications about project/contract status',
      channels: {
        email: {
          pros: ['Searchable record', 'You control when you read it', 'Works offline'],
          cons: ['Only you see it (team not aware)', 'Low urgency signal']
        },
        teams: {
          pros: ['Team is aware', 'Good context in team channel', 'Searchable'],
          cons: ['Might get buried in chat']
        },
        slack: {
          pros: ['Team is aware', 'Immediate notification'],
          cons: ['Same as Teams']
        },
        inApp: {
          pros: ['You see when you log in'],
          cons: ['Team not aware']
        }
      },
      guideQuestions: [
        {
          q: 'Does your team need to know, or is this just for you?',
          context: 'Team → Teams/Slack. Just me → Email.'
        },
        {
          q: 'How urgent is this?',
          context: 'Very urgent → Add Push. Normal → Email is fine.'
        }
      ],
      recommended: 'Teams or Slack (if team-visible needed) OR Email (if just for you)',
      recommendedWhy: 'Status updates work best where context is visible—either email (personal record) or team chat (team aware).'
    },
    'Alerts': {
      description: 'Error messages and urgent issues requiring attention',
      channels: {
        push: {
          pros: ['Immediate interrupt', 'See on mobile', 'Can\'t ignore'],
          cons: ['Very interruptive', 'Should be used sparingly']
        },
        email: {
          pros: ['Permanent record', 'Critical for compliance/investigation'],
          cons: ['Slow to respond']
        },
        inApp: {
          pros: ['See immediately when you log in', 'Easy to take action'],
          cons: ['Might miss if you\'re not in GEP']
        }
      },
      guideQuestions: [
        {
          q: 'Does this need immediate response, or can you fix it when you see it?',
          context: 'Immediate → Push. Can wait → In-App or Email.'
        },
        {
          q: 'Do you need a permanent record?',
          context: 'Yes → Always use Email. No → In-App or Push is fine.'
        }
      ],
      recommended: 'Email + In-App (+ Push if emergency)',
      recommendedWhy: 'Alerts need both immediate visibility (In-App) and permanent record (Email). Push only if true emergency.'
    },
    'Assignments': {
      description: 'Notifications about new work or tasks assigned to you',
      channels: {
        email: {
          pros: ['You have a permanent record', 'Can refer back anytime'],
          cons: ['Might get lost in inbox']
        },
        inApp: {
          pros: ['See immediately when you log in', 'See with full context'],
          cons: ['Might miss if you don\'t log in daily']
        },
        teams: {
          pros: ['Team context', 'Your manager/team sees you got the assignment'],
          cons: ['Easy to lose in chat thread']
        },
        slack: {
          pros: ['Team is aware', 'Easy to see'],
          cons: ['Easy to lose in thread']
        }
      },
      guideQuestions: [
        {
          q: 'Do you log into GEP daily?',
          context: 'Yes → In-App works. No → Email is safer.'
        },
        {
          q: 'Does your manager need to know you got the assignment?',
          context: 'Yes → Add Teams. No → Email + In-App is enough.'
        }
      ],
      recommended: 'Email + In-App (+ Teams if manager oversight needed)',
      recommendedWhy: 'Email is your safety net. In-App lets you act in GEP. Teams adds transparency.'
    }
  };

  const renderChannelCard = (channelName, channelData) => (
    <div key={channelName} className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
      <h4 className="font-semibold text-white capitalize mb-3">{channelName === 'inApp' ? 'In-App' : channelName === 'push' ? 'Push (Mobile)' : channelName}</h4>
      
      {channelData.pros && (
        <div className="mb-3">
          <p className="text-xs text-slate-400 font-semibold mb-2">GOOD FOR:</p>
          <ul className="space-y-1">
            {channelData.pros.map((pro, i) => (
              <li key={i} className="text-sm text-emerald-300 flex gap-2">
                <span>✓</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {channelData.cons && (
        <div>
          <p className="text-xs text-slate-400 font-semibold mb-2">DRAWBACKS:</p>
          <ul className="space-y-1">
            {channelData.cons.map((con, i) => (
              <li key={i} className="text-sm text-red-300 flex gap-2">
                <span>✗</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <HelpCircle className="w-8 h-8 text-blue-400" />
            <h1 className="text-3xl font-bold text-white">Notification Guide</h1>
          </div>
          <p className="text-slate-400">Understand which channels work best for different notification types</p>
        </div>

        {/* Home Screen */}
        {mode === 'home' && (
          <div className="space-y-4">
            <button
              onClick={() => setMode('search')}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg p-6 text-left transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold mb-1">I want to configure a notification type</h2>
                  <p className="text-blue-100 text-sm">Get guided through channel options for a specific notification</p>
                </div>
                <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            <button
              onClick={() => {
                setSelectedNotification('overview');
                setMode('guide');
              }}
              className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-lg p-6 text-left transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold mb-1">I want to learn the basics</h2>
                  <p className="text-slate-400 text-sm">Understand when each channel works best (general principles)</p>
                </div>
                <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            {/* Quick Reference */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 mt-8">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-400" />
                Quick Reference
              </h3>
              <div className="space-y-3">
                <div className="text-sm">
                  <p className="font-semibold text-white mb-1">📧 Email</p>
                  <p className="text-slate-400">Best for: archival, offline access, sensitive info</p>
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-white mb-1">🏢 In-App</p>
                  <p className="text-slate-400">Best for: immediate action when you're in GEP</p>
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-white mb-1">👥 Teams/Slack</p>
                  <p className="text-slate-400">Best for: team visibility and context</p>
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-white mb-1">📱 Push</p>
                  <p className="text-slate-400">Best for: urgent, can't-miss items only</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search/Browse Notification Types */}
        {mode === 'search' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Which notification type?</h2>
            
            <div className="space-y-3">
              {notificationTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setSelectedNotification(type);
                    setUserAnswers({});
                    setMode('guide');
                  }}
                  className="w-full text-left bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg p-4 transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors">{type}</h3>
                      <p className="text-sm text-slate-400">{channelGuides[type].description}</p>
                    </div>
                    <ChevronRight className="text-slate-500 group-hover:text-blue-400 transition-colors" />
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={() => setMode('home')}
              className="text-slate-400 hover:text-slate-300 text-sm"
            >
              ← Back
            </button>
          </div>
        )}

        {/* Guide for Selected Notification */}
        {mode === 'guide' && selectedNotification === 'overview' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Understanding Notification Channels</h2>

            <div className="space-y-4">
              {['email', 'inApp', 'teams', 'slack', 'push'].map((channel) => (
                <div key={channel} className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
                  <h3 className="font-semibold text-white capitalize mb-3">{channel === 'inApp' ? 'In-App' : channel === 'push' ? 'Push (Mobile)' : channel}</h3>
                  
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-slate-400 font-semibold mb-2">BEST FOR:</p>
                      <p className="text-sm text-slate-300">
                        {channel === 'email' && 'Anything you need to find again later. Approvals, reviews, errors. Works when offline.'}
                        {channel === 'inApp' && 'Notifications that need immediate action in GEP. Approvals, assignments. Only if you log in regularly.'}
                        {channel === 'teams' && 'Notifications your team needs to see. Status updates, team announcements.'}
                        {channel === 'slack' && 'Team notifications. Use only if you don\'t already use Teams (avoid duplication).'}
                        {channel === 'push' && 'Urgent, can\'t-miss items only. Use sparingly. Requires mobile.'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-semibold mb-2">KEY TRADEOFF:</p>
                      <p className="text-sm text-slate-300">
                        {channel === 'email' && 'Slow delivery + searchable archive (good) vs. gets lost in inbox (bad)'}
                        {channel === 'inApp' && 'Immediate action (good) vs. only if you\'re in GEP (bad)'}
                        {channel === 'teams' && 'Team context (good) vs. notification gets buried in thread (bad)'}
                        {channel === 'slack' && 'Team context (good) vs. notification gets buried, duplicates Teams (bad)'}
                        {channel === 'push' && 'Can\'t miss it (good) vs. interrupts you (bad)'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-4">
              <h3 className="font-semibold text-blue-300 mb-2">Best Practice</h3>
              <p className="text-sm text-blue-200">Most users benefit from 2-3 channels per notification type, not just one. Email is usually a good safety net.</p>
            </div>

            <button
              onClick={() => setMode('home')}
              className="text-slate-400 hover:text-slate-300 text-sm"
            >
              ← Back
            </button>
          </div>
        )}

        {mode === 'guide' && selectedNotification && selectedNotification !== 'overview' && (
          <div className="space-y-6">
            <div>
              <button
                onClick={() => setMode('search')}
                className="text-slate-400 hover:text-slate-300 text-sm mb-4"
              >
                ← Back
              </button>
              <h2 className="text-3xl font-bold text-white mb-2">{selectedNotification}</h2>
              <p className="text-slate-400">{channelGuides[selectedNotification].description}</p>
            </div>

            {/* Channel Options */}
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Channel Options</h3>
              <div className="grid grid-cols-1 gap-3">
                {Object.entries(channelGuides[selectedNotification].channels).map(([channelName, channelData]) =>
                  renderChannelCard(channelName, channelData)
                )}
              </div>
            </div>

            {/* Guided Questions */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 space-y-4">
              <h3 className="text-lg font-bold text-white">Let's figure out what works for you</h3>
              
              {channelGuides[selectedNotification].guideQuestions.map((item, i) => (
                <div key={i} className="space-y-2">
                  <p className="font-semibold text-white">{item.q}</p>
                  <p className="text-sm text-slate-400 italic">{item.context}</p>
                </div>
              ))}
            </div>

            {/* Recommendation */}
            <div className="bg-gradient-to-br from-emerald-950 to-emerald-900/30 border border-emerald-700 rounded-lg p-6">
              <h3 className="text-lg font-bold text-emerald-300 mb-2">Our Recommendation</h3>
              <p className="text-emerald-200 mb-3 font-semibold">{channelGuides[selectedNotification].recommended}</p>
              <p className="text-emerald-200/80 text-sm">{channelGuides[selectedNotification].recommendedWhy}</p>
              
              <div className="mt-4 pt-4 border-t border-emerald-700">
                <p className="text-sm text-emerald-300">
                  💡 Go to your notification settings and enable these channels. You can always adjust later based on what works for you.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}