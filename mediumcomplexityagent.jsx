import React, { useState } from 'react';
import { ChevronRight, HelpCircle, Info, X, Check, AlertCircle } from 'lucide-react';

export default function SimplifiedNotificationAgentWithChanges() {
  const [mode, setMode] = useState('home'); // home, search, guide, preview, confirmation
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [previewChanges, setPreviewChanges] = useState(null);
  const [currentSettings, setCurrentSettings] = useState({
    'Approvals': { email: false, inApp: false, teams: false, slack: false, push: false },
    'Reviews': { email: true, inApp: true, teams: false, slack: false, push: false },
    'Assignments': { email: true, inApp: true, teams: false, slack: false, push: false },
    'Status Updates': { email: true, inApp: false, teams: false, slack: false, push: false },
    'Alerts': { email: true, inApp: true, teams: false, slack: false, push: true },
    'Milestones': { email: true, inApp: false, teams: false, slack: false, push: false },
  });
  const [appliedSettings, setAppliedSettings] = useState(currentSettings);
  const [lastChange, setLastChange] = useState(null);
  const [showUndo, setShowUndo] = useState(false);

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
      recommended: { email: true, inApp: true, teams: false, slack: false, push: false },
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
      recommended: { email: true, inApp: false, teams: false, slack: false, push: false },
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
      recommended: { email: false, inApp: false, teams: true, slack: false, push: false },
      recommendedWhy: 'Status updates work best where context is visible—team channels work best.'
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
      recommended: { email: true, inApp: true, teams: false, slack: false, push: true },
      recommendedWhy: 'Alerts need both immediate visibility (In-App) and permanent record (Email). Push for mobile alerts.'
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
        }
      },
      recommended: { email: true, inApp: true, teams: false, slack: false, push: false },
      recommendedWhy: 'Email is your safety net. In-App lets you act in GEP. Both ensure you don\'t miss assignments.'
    },
    'Milestones': {
      description: 'Milestone reached/approaching notifications',
      channels: {
        email: {
          pros: ['Permanent record', 'Can reference later'],
          cons: ['Low urgency']
        },
        teams: {
          pros: ['Team celebration', 'Project context'],
          cons: ['Gets buried']
        }
      },
      recommended: { email: true, inApp: false, teams: false, slack: false, push: false },
      recommendedWhy: 'Milestones are informational. Email creates a record. Team channel is optional.'
    }
  };

  const handleSelectNotificationType = (type) => {
    setSelectedNotification(type);
    setUserAnswers({});
    setMode('guide');
  };

  const handleRecommendation = (type) => {
    const recommendation = channelGuides[type].recommended;
    setPreviewChanges({
      type,
      oldSettings: currentSettings[type],
      newSettings: recommendation
    });
    setMode('preview');
  };

  const handleApplyChanges = () => {
    if (!previewChanges) return;
    
    const newSettings = { ...appliedSettings };
    newSettings[previewChanges.type] = previewChanges.newSettings;
    setAppliedSettings(newSettings);
    
    setLastChange({
      type: previewChanges.type,
      oldSettings: previewChanges.oldSettings,
      newSettings: previewChanges.newSettings
    });
    
    setShowUndo(true);
    setMode('confirmation');
    setTimeout(() => setShowUndo(false), 8000);
  };

  const handleUndo = () => {
    if (!lastChange) return;
    const newSettings = { ...appliedSettings };
    newSettings[lastChange.type] = lastChange.oldSettings;
    setAppliedSettings(newSettings);
    setShowUndo(false);
    setLastChange(null);
  };

  const handleCustomizeAndApply = (customSettings) => {
    if (!previewChanges) return;
    const newSettings = { ...appliedSettings };
    newSettings[previewChanges.type] = customSettings;
    setAppliedSettings(newSettings);
    
    setLastChange({
      type: previewChanges.type,
      oldSettings: previewChanges.oldSettings,
      newSettings: customSettings
    });
    
    setShowUndo(true);
    setMode('confirmation');
    setTimeout(() => setShowUndo(false), 8000);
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

  const ChannelToggleRow = ({ channelKey, channelName, currentValue, onChange }) => (
    <div className="flex items-center justify-between py-3 px-4 bg-slate-800/30 rounded-lg">
      <div>
        <p className="font-semibold text-white capitalize">
          {channelKey === 'inApp' ? 'In-App' : channelKey === 'push' ? 'Push (Mobile)' : channelKey}
        </p>
        <p className="text-xs text-slate-400">
          {currentValue ? '→ Currently ON' : '→ Currently OFF'}
        </p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={currentValue}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
      </label>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <HelpCircle className="w-8 h-8 text-blue-400" />
            <h1 className="text-3xl font-bold text-white">Notification Settings Assistant</h1>
          </div>
          <p className="text-slate-400">Get guided recommendations and apply them directly to your settings</p>
        </div>

        {/* Undo Toast */}
        {showUndo && lastChange && (
          <div className="fixed bottom-6 right-6 bg-green-900/90 border border-green-700 rounded-lg p-4 max-w-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-300">Updated!</p>
                  <p className="text-sm text-green-200">{lastChange.type} settings have been applied</p>
                </div>
              </div>
              <button
                onClick={handleUndo}
                className="text-green-300 hover:text-green-200 text-sm font-semibold underline"
              >
                Undo
              </button>
            </div>
          </div>
        )}

        {/* Home Screen */}
        {mode === 'home' && (
          <div className="space-y-4">
            <button
              onClick={() => setMode('search')}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg p-6 text-left transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold mb-1">Configure a notification type</h2>
                  <p className="text-blue-100 text-sm">Get guided recommendations and apply them immediately</p>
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
                  <h2 className="text-xl font-bold mb-1">Learn the basics</h2>
                  <p className="text-slate-400 text-sm">Understand when each channel works best</p>
                </div>
                <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            {/* Quick Reference */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 mt-8">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-400" />
                Your Current Settings
              </h3>
              <div className="space-y-2 text-sm">
                {notificationTypes.slice(0, 4).map((type) => {
                  const enabled = Object.values(appliedSettings[type]).filter(v => v).length;
                  return (
                    <div key={type} className="flex items-center justify-between py-2 border-b border-slate-700 last:border-0">
                      <span className="text-slate-300">{type}</span>
                      <span className="text-xs bg-blue-900/50 text-blue-300 px-2 py-1 rounded">{enabled} channel{enabled !== 1 ? 's' : ''}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Search/Browse Notification Types */}
        {mode === 'search' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white">Which notification type?</h2>
            
            <div className="space-y-3">
              {notificationTypes.map((type) => {
                const enabled = Object.values(appliedSettings[type]).filter(v => v).length;
                return (
                  <button
                    key={type}
                    onClick={() => handleSelectNotificationType(type)}
                    className="w-full text-left bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg p-4 transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors">{type}</h3>
                        <p className="text-sm text-slate-400">{channelGuides[type].description}</p>
                        <p className="text-xs text-slate-500 mt-1">{enabled} channel{enabled !== 1 ? 's' : ''} enabled</p>
                      </div>
                      <ChevronRight className="text-slate-500 group-hover:text-blue-400 transition-colors" />
                    </div>
                  </button>
                );
              })}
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

        {/* Guide for Specific Notification Type */}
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

            {/* Recommendation Card */}
            <div className="bg-gradient-to-br from-emerald-950 to-emerald-900/30 border border-emerald-700 rounded-lg p-6">
              <h3 className="text-lg font-bold text-emerald-300 mb-2">Our Recommendation</h3>
              <p className="text-emerald-200 mb-3 font-semibold">
                {Object.entries(channelGuides[selectedNotification].recommended)
                  .filter(([_, enabled]) => enabled)
                  .map(([channel]) => channel === 'inApp' ? 'In-App' : channel === 'push' ? 'Push' : channel.charAt(0).toUpperCase() + channel.slice(1))
                  .join(' + ')}
              </p>
              <p className="text-emerald-200/80 text-sm mb-4">{channelGuides[selectedNotification].recommendedWhy}</p>
              
              <button
                onClick={() => handleRecommendation(selectedNotification)}
                className="w-full px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold transition-colors"
              >
                Preview & Apply Changes
              </button>
            </div>
          </div>
        )}

        {/* Preview Changes */}
        {mode === 'preview' && previewChanges && (
          <PreviewPanel
            notification={previewChanges.type}
            oldSettings={previewChanges.oldSettings}
            newSettings={previewChanges.newSettings}
            onApply={handleApplyChanges}
            onCustomize={(customSettings) => handleCustomizeAndApply(customSettings)}
            onCancel={() => {
              setMode('guide');
              setPreviewChanges(null);
            }}
          />
        )}

        {/* Confirmation */}
        {mode === 'confirmation' && lastChange && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-green-950 to-green-900/30 border border-green-700 rounded-lg p-8 text-center">
              <Check className="w-16 h-16 text-green-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-green-300 mb-2">Done!</h2>
              <p className="text-green-200 mb-4">{lastChange.type} settings have been updated</p>
              <p className="text-green-200/80 text-sm mb-6">Changes are live immediately.</p>
              
              {/* Changed Channels */}
              <div className="bg-slate-900/50 rounded-lg p-4 mb-6 inline-block">
                <p className="text-xs text-slate-400 font-semibold mb-3">UPDATED CHANNELS:</p>
                <div className="space-y-2">
                  {Object.entries(lastChange.newSettings).map(([channel, enabled]) => (
                    <div key={channel} className="flex items-center gap-2 text-sm text-slate-300">
                      <span className={enabled ? '→' : '×'}></span>
                      <span className="capitalize">{channel === 'inApp' ? 'In-App' : channel === 'push' ? 'Push (Mobile)' : channel}</span>
                      <span className={enabled ? 'text-green-400 ml-auto' : 'text-red-400 ml-auto'}>
                        {enabled ? 'ON' : 'OFF'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setMode('search')}
                  className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold transition-colors"
                >
                  Optimize Another Type
                </button>
                <button
                  onClick={() => setMode('home')}
                  className="w-full px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded font-semibold transition-colors"
                >
                  Done for Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Preview Panel Component
function PreviewPanel({ notification, oldSettings, newSettings, onApply, onCustomize, onCancel }) {
  const [customSettings, setCustomSettings] = useState({ ...newSettings });

  const handleToggle = (channel) => {
    setCustomSettings({
      ...customSettings,
      [channel]: !customSettings[channel]
    });
  };

  const handleCustomizeApply = () => {
    onCustomize(customSettings);
  };

  const channelLabels = {
    email: 'Email',
    inApp: 'In-App',
    teams: 'Teams',
    slack: 'Slack',
    push: 'Push (Mobile)'
  };

  const hasChanges = JSON.stringify(customSettings) !== JSON.stringify(oldSettings);

  return (
    <div className="space-y-6">
      <div>
        <button
          onClick={onCancel}
          className="text-slate-400 hover:text-slate-300 text-sm mb-4"
        >
          ← Cancel
        </button>
        <h2 className="text-3xl font-bold text-white mb-2">Review Changes</h2>
        <p className="text-slate-400">{notification} notification settings</p>
      </div>

      {/* Preview Card */}
      <div className="bg-gradient-to-br from-blue-950 to-blue-900/30 border border-blue-700 rounded-lg p-6">
        <h3 className="text-lg font-bold text-blue-300 mb-4">What I'll change:</h3>
        
        <div className="space-y-3 mb-6">
          {Object.entries(customSettings).map(([channel, enabled]) => {
            const wasEnabled = oldSettings[channel];
            const isChanging = enabled !== wasEnabled;
            
            return (
              <ChannelToggleRow
                key={channel}
                channelKey={channel}
                channelName={channelLabels[channel]}
                currentValue={enabled}
                onChange={(value) => handleToggle(channel)}
              />
            );
          })}
        </div>

        {/* Change Summary */}
        <div className="bg-slate-900/50 rounded-lg p-4">
          <p className="text-xs text-slate-400 font-semibold mb-2">SUMMARY:</p>
          <div className="space-y-1 text-sm">
            {Object.entries(customSettings).map(([channel, enabled]) => {
              const wasEnabled = oldSettings[channel];
              if (enabled === wasEnabled) return null;
              return (
                <div key={channel} className={enabled ? 'text-emerald-300' : 'text-red-300'}>
                  {enabled ? '✓' : '✗'} {enabled ? 'Enable' : 'Disable'}: {channelLabels[channel]}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sensitivity Warning */}
      <div className="bg-amber-950/30 border border-amber-700 rounded-lg p-4">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-300 mb-1">Reminder</p>
            <p className="text-sm text-amber-200">You can undo this right after applying if you change your mind.</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={handleCustomizeApply}
          disabled={!hasChanges}
          className={`w-full px-6 py-3 rounded font-semibold transition-colors ${
            hasChanges
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-slate-700 text-slate-400 cursor-not-allowed'
          }`}
        >
          Apply Changes
        </button>
        <button
          onClick={onCancel}
          className="w-full px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded font-semibold transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function ChannelToggleRow({ channelKey, channelName, currentValue, onChange }) {
  return (
    <div className="flex items-center justify-between py-3 px-4 bg-slate-800/30 rounded-lg">
      <div>
        <p className="font-semibold text-white">{channelName}</p>
        <p className="text-xs text-slate-400">
          {currentValue ? '→ Enable' : '→ Disable'}
        </p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={currentValue}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
      </label>
    </div>
  );
}
