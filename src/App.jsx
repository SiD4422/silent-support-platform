import React, { useState, useEffect, useMemo } from 'react';
import { 
  MessageCircle, 
  BookOpen, 
  Heart, 
  Send, 
  Flag, 
  CheckCircle, 
  Edit3, 
  X,
  AlertTriangle,
  Users,
  Clock,
  Plus,
  ArrowRight,
  Shield,
  Sparkles,
  Zap,
  Eye,
  EyeOff,
  Wifi,
  WifiOff
} from 'lucide-react';
import DatabaseService from './database';

// Generate or retrieve user ID
const getUserId = () => {
  let userId = localStorage.getItem('silent-support-user-id');
  if (!userId) {
    userId = 'user_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('silent-support-user-id', userId);
  }
  return userId;
};

// Categories with rate limits (in hours)
const CATEGORIES = {
  emotional: { 
    name: 'Emotional Support', 
    limit: 4, 
    icon: Heart, 
    color: 'from-pink-500 to-rose-500',
    bgColor: 'bg-gradient-to-br from-pink-50 to-rose-50',
    description: 'Share your feelings, get emotional support'
  },
  academic: { 
    name: 'Academic Help', 
    limit: 2, 
    icon: BookOpen, 
    color: 'from-blue-500 to-indigo-500',
    bgColor: 'bg-gradient-to-br from-blue-50 to-indigo-50',
    description: 'Study help, homework, learning challenges'
  },
  social: { 
    name: 'Social Situations', 
    limit: 3, 
    icon: Users, 
    color: 'from-green-500 to-emerald-500',
    bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50',
    description: 'Relationships, social anxiety, connections'
  },
  general: { 
    name: 'General Advice', 
    limit: 2, 
    icon: MessageCircle, 
    color: 'from-purple-500 to-violet-500',
    bgColor: 'bg-gradient-to-br from-purple-50 to-violet-50',
    description: 'Life advice, decisions, general guidance'
  }
};

// Help types
const HELP_TYPES = {
  advice: 'I need advice',
  resources: 'I need resources/links',
  listen: 'I just need someone to listen'
};

function App() {
  const [currentView, setCurrentView] = useState('browse');
  const [requests, setRequests] = useState([]);
  const [requestResponses, setRequestResponses] = useState({}); // Store responses by request ID
  const [newRequest, setNewRequest] = useState({
    category: 'emotional',
    helpType: 'advice',
    title: '',
    description: ''
  });
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [editingRequest, setEditingRequest] = useState(null);
  const [showReflection, setShowReflection] = useState(false);
  const [reflectionData, setReflectionData] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [loading, setLoading] = useState(true);
  const [canPost, setCanPost] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showFollowUp, setShowFollowUp] = useState(null); // For follow-up modal
  const [followUpText, setFollowUpText] = useState('');
  const [showPreferences, setShowPreferences] = useState(false);
  const [userPreferences, setUserPreferences] = useState([]);
  const [hasSetPreferences, setHasSetPreferences] = useState(false);

  const userId = getUserId();

  // Load user preferences on startup
  useEffect(() => {
    const savedPreferences = localStorage.getItem('silent-support-preferences');
    if (savedPreferences) {
      try {
        const preferences = JSON.parse(savedPreferences);
        setUserPreferences(preferences);
        setHasSetPreferences(true);
      } catch (error) {
        console.error('Error loading preferences:', error);
        setShowPreferences(true);
      }
    } else {
      // First time user - show preferences modal
      setShowPreferences(true);
    }
  }, []);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Enhanced data persistence - save immediately on any change
  useEffect(() => {
    if (requests.length >= 0) {
      console.log('Auto-saving requests to localStorage:', requests.length);
      localStorage.setItem('silent-support-data', JSON.stringify(requests));
    }
  }, [requests]);

  // Save responses separately for better persistence
  useEffect(() => {
    if (Object.keys(requestResponses).length > 0) {
      console.log('Auto-saving responses to localStorage');
      localStorage.setItem('silent-support-responses', JSON.stringify(requestResponses));
    }
  }, [requestResponses]);

  // Load data from Firebase with enhanced localStorage fallback
  useEffect(() => {
    console.log('Setting up Firebase connection...');
    setLoading(true);
    
    // Always load localStorage first for instant display
    const savedData = localStorage.getItem('silent-support-data');
    const savedResponses = localStorage.getItem('silent-support-responses');
    
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        console.log('Loaded requests from localStorage:', parsedData.length);
        setRequests(parsedData);
      } catch (error) {
        console.error('Error parsing localStorage data:', error);
      }
    }
    
    if (savedResponses) {
      try {
        const parsedResponses = JSON.parse(savedResponses);
        console.log('Loaded responses from localStorage');
        setRequestResponses(parsedResponses);
      } catch (error) {
        console.error('Error parsing localStorage responses:', error);
      }
    }
    
    try {
      // Then try to connect to Firebase for real-time updates
      const unsubscribe = DatabaseService.subscribeToRequests((fetchedRequests) => {
        console.log('Received requests from Firebase:', fetchedRequests.length);
        setRequests(fetchedRequests);
        // Save to localStorage immediately
        localStorage.setItem('silent-support-data', JSON.stringify(fetchedRequests));
        setLoading(false);
      });

      return () => {
        console.log('Cleaning up Firebase subscription');
        unsubscribe();
      };
    } catch (error) {
      console.error('Firebase connection failed, using localStorage only:', error);
      setLoading(false);
    }
  }, []);

  // Subscribe to responses for each request
  useEffect(() => {
    const unsubscribes = [];
    
    requests.forEach(request => {
      try {
        const unsubscribe = DatabaseService.subscribeToResponses(request.id, (responses) => {
          setRequestResponses(prev => ({
            ...prev,
            [request.id]: responses
          }));
        });
        unsubscribes.push(unsubscribe);
      } catch (error) {
        console.error('Failed to subscribe to responses for request:', request.id, error);
      }
    });

    return () => {
      unsubscribes.forEach(unsubscribe => unsubscribe());
    };
  }, [requests]);

  // Check rate limits (with Firebase support)
  const canPostInCategory = async (category) => {
    if (!isOnline) {
      // Fallback to localStorage check when offline
      const limit = CATEGORIES[category].limit;
      const cutoff = Date.now() - (limit * 60 * 60 * 1000);
      const recentPosts = requests.filter(r => 
        r.authorId === userId && 
        r.category === category && 
        r.createdAt > cutoff
      );
      return recentPosts.length === 0;
    }

    try {
      return await DatabaseService.checkRateLimit(userId, category, CATEGORIES[category].limit);
    } catch (error) {
      console.error('Rate limit check failed, using localStorage fallback:', error);
      // Fallback to localStorage check
      const limit = CATEGORIES[category].limit;
      const cutoff = Date.now() - (limit * 60 * 60 * 1000);
      const recentPosts = requests.filter(r => 
        r.authorId === userId && 
        r.category === category && 
        r.createdAt > cutoff
      );
      return recentPosts.length === 0;
    }
  };

  // Check if user can post in current category (for UI)
  useEffect(() => {
    const checkCanPost = async () => {
      const result = await canPostInCategory(newRequest.category);
      setCanPost(result);
    };
    
    checkCanPost();
  }, [newRequest.category, requests, isOnline]);

  // Crisis detection
  const detectCrisis = (text) => {
    const crisisKeywords = [
      'suicide', 'kill myself', 'end it all', 'not worth living',
      'hurt myself', 'self harm', 'cutting', 'overdose'
    ];
    return crisisKeywords.some(keyword => 
      text.toLowerCase().includes(keyword)
    );
  };

  // Submit new request (with Firebase)
  const submitRequest = async () => {
    if (!newRequest.title.trim() || !newRequest.description.trim()) return;
    
    setIsSubmitting(true);
    
    try {
      const canPostNow = await canPostInCategory(newRequest.category);
      if (!canPostNow) {
        alert(`Please wait ${CATEGORIES[newRequest.category].limit} hours between posts in this category.`);
        setIsSubmitting(false);
        return;
      }

      const hasCrisis = detectCrisis(newRequest.title + ' ' + newRequest.description);
      
      const request = {
        authorId: userId,
        category: newRequest.category,
        helpType: newRequest.helpType,
        title: newRequest.title,
        description: newRequest.description,
        status: 'open',
        hasCrisis
      };

      console.log('Submitting request to Firebase:', request);
      
      try {
        // Try Firebase first
        await DatabaseService.addRequest(request);
        console.log('Request successfully added to Firebase');
      } catch (error) {
        console.error('Firebase failed, using localStorage fallback:', error);
        // Fallback to localStorage if Firebase fails
        const offlineRequest = {
          ...request,
          id: Date.now().toString(),
          createdAt: Date.now(),
          responses: [],
          reportCount: 0,
          isHidden: false
        };
        
        setRequests(prev => {
          const updated = [offlineRequest, ...prev];
          localStorage.setItem('silent-support-data', JSON.stringify(updated));
          return updated;
        });
      }
      
      setNewRequest({ category: 'emotional', helpType: 'advice', title: '', description: '' });
      setCurrentView('browse');
    } catch (error) {
      console.error('Error submitting request:', error);
      alert('Failed to submit request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit response (enhanced with follow-up support)
  const submitResponse = async () => {
    if (!responseText.trim() || !selectedRequest) return;
    
    // Can't respond to own request
    if (selectedRequest.authorId === userId) {
      alert("You can't respond to your own request.");
      return;
    }

    const response = {
      authorId: userId,
      text: responseText,
      isFollowUp: false, // Track if this is a follow-up question
      parentResponseId: null // For threading conversations
    };

    try {
      console.log('Adding response to Firebase for request:', selectedRequest.id);
      
      try {
        // Try Firebase first
        const responseId = await DatabaseService.addResponse(selectedRequest.id, response);
        console.log('Response successfully added to Firebase with ID:', responseId);
        
        // Show helper reflection
        setReflectionData({ requestId: selectedRequest.id, responseId });
        setShowReflection(true);
      } catch (error) {
        console.error('Firebase failed for response, using localStorage fallback:', error);
        
        // Fallback to localStorage
        const offlineResponse = {
          ...response,
          id: Date.now().toString(),
          createdAt: Date.now(),
          reportCount: 0,
          isHidden: false
        };
        
        setRequests(prev => {
          const updated = prev.map(r => {
            if (r.id === selectedRequest.id) {
              return { 
                ...r, 
                responses: [...(r.responses || []), offlineResponse], 
                status: 'in-progress' 
              };
            }
            return r;
          });
          
          // Save immediately
          localStorage.setItem('silent-support-data', JSON.stringify(updated));
          return updated;
        });
        
        // Show helper reflection
        setReflectionData({ requestId: selectedRequest.id, responseId: offlineResponse.id });
        setShowReflection(true);
      }
      
      setResponseText('');
      setSelectedRequest(null);
    } catch (error) {
      console.error('Error submitting response:', error);
      alert('Failed to submit response. Please try again.');
    }
  };

  // New function: Submit follow-up question (enhanced with Firebase support)
  const submitFollowUp = async (originalRequestId, followUpText) => {
    if (!followUpText.trim()) return;

    const followUpResponse = {
      authorId: userId,
      text: followUpText,
      isFollowUp: true,
      parentResponseId: null
    };

    try {
      console.log('Adding follow-up question for request:', originalRequestId);
      console.log('Follow-up response:', followUpResponse);
      
      try {
        // Try Firebase first
        const responseId = await DatabaseService.addResponse(originalRequestId, followUpResponse);
        console.log('Follow-up successfully added to Firebase with ID:', responseId);
      } catch (error) {
        console.error('Firebase failed for follow-up, using localStorage fallback:', error);
        
        // Fallback to localStorage
        const offlineFollowUp = {
          ...followUpResponse,
          id: Date.now().toString(),
          createdAt: Date.now(),
          reportCount: 0,
          isHidden: false
        };
        
        setRequests(prev => {
          const updated = prev.map(r => {
            if (r.id === originalRequestId) {
              const updatedRequest = { 
                ...r, 
                responses: [...(r.responses || []), offlineFollowUp],
                status: 'in-progress' // Keep conversation active
              };
              console.log('Updated request with follow-up:', updatedRequest);
              return updatedRequest;
            }
            return r;
          });
          
          console.log('All requests after follow-up:', updated);
          
          // Save immediately to localStorage
          localStorage.setItem('silent-support-data', JSON.stringify(updated));
          
          return updated;
        });
      }
      
      console.log('Follow-up question added successfully');
    } catch (error) {
      console.error('Error submitting follow-up:', error);
      alert('Failed to submit follow-up. Please try again.');
    }
  };

  // Mark as resolved (with Firebase)
  const markResolved = async (requestId) => {
    try {
      console.log('Marking request as resolved:', requestId);
      
      try {
        // Try Firebase first
        await DatabaseService.updateRequestStatus(requestId, 'resolved');
        console.log('Request status updated in Firebase successfully');
      } catch (error) {
        console.error('Firebase failed for status update, using localStorage fallback:', error);
        
        // Fallback to localStorage
        setRequests(prev => {
          const updated = prev.map(r => 
            r.id === requestId ? { ...r, status: 'resolved' } : r
          );
          
          console.log('Updated request status in localStorage');
          localStorage.setItem('silent-support-data', JSON.stringify(updated));
          
          return updated;
        });
      }
    } catch (error) {
      console.error('Error marking as resolved:', error);
      alert('Failed to update status. Please try again.');
    }
  };

  // Report content (with Firebase)
  const reportContent = async (requestId, responseId = null) => {
    try {
      console.log('Reporting content:', { requestId, responseId });
      
      try {
        // Try Firebase first
        if (responseId) {
          await DatabaseService.reportContent(responseId, true);
        } else {
          await DatabaseService.reportContent(requestId, false);
        }
        console.log('Content reported in Firebase successfully');
      } catch (error) {
        console.error('Firebase failed for reporting, using localStorage fallback:', error);
        
        // Fallback to localStorage
        setRequests(prev => {
          const updated = prev.map(r => {
            if (r.id === requestId) {
              if (responseId) {
                // Report response
                const updatedResponses = (r.responses || []).map(resp => {
                  if (resp.id === responseId) {
                    const newReportCount = resp.reportCount + 1;
                    return {
                      ...resp,
                      reportCount: newReportCount,
                      isHidden: newReportCount >= 2
                    };
                  }
                  return resp;
                });
                return { ...r, responses: updatedResponses };
              } else {
                // Report request
                const newReportCount = r.reportCount + 1;
                return {
                  ...r,
                  reportCount: newReportCount,
                  isHidden: newReportCount >= 2
                };
              }
            }
            return r;
          });
          
          localStorage.setItem('silent-support-data', JSON.stringify(updated));
          
          return updated;
        });
      }
    } catch (error) {
      console.error('Error reporting content:', error);
      alert('Failed to report content. Please try again.');
    }
  };

  // Withdraw request (with Firebase)
  const withdrawRequest = async (requestId) => {
    try {
      console.log('Attempting to withdraw request:', requestId);
      
      try {
        // Try Firebase first
        await DatabaseService.deleteRequest(requestId);
        console.log('Request deleted from Firebase successfully');
      } catch (error) {
        console.error('Firebase failed for deletion, using localStorage fallback:', error);
        
        // Fallback to localStorage
        setRequests(prev => {
          const filtered = prev.filter(r => r.id !== requestId);
          console.log('Requests after withdrawal:', filtered.length);
          
          localStorage.setItem('silent-support-data', JSON.stringify(filtered));
          
          return filtered;
        });
      }
    } catch (error) {
      console.error('Error withdrawing request:', error);
      alert('Failed to withdraw request. Please try again.');
    }
  };

  // Save helper reflection
  const saveReflection = (feeling) => {
    const reflections = JSON.parse(localStorage.getItem('helper-reflections') || '[]');
    reflections.push({
      requestId: reflectionData.requestId,
      responseId: reflectionData.responseId,
      feeling,
      timestamp: Date.now()
    });
    localStorage.setItem('helper-reflections', JSON.stringify(reflections));
    setShowReflection(false);
    setReflectionData(null);
  };

  // Get community context
  const getCommunityContext = useMemo(() => {
    const activeRequests = requests.filter(r => !r.isHidden && r.status === 'open').length;
    const helpedToday = requests.filter(r => 
      r.status === 'resolved' && 
      Date.now() - r.createdAt < 24 * 60 * 60 * 1000
    ).length;
    
    return { activeRequests, helpedToday };
  }, [requests]);

  // Filter and sort requests with preferences (fixed)
  const visibleRequests = useMemo(() => {
    let filteredRequests = requests.filter(r => !r.isHidden);
    
    // Apply user preferences filter if set, BUT always show user's own requests
    if (hasSetPreferences && userPreferences.length > 0) {
      filteredRequests = filteredRequests.filter(r => 
        userPreferences.includes(r.category) || r.authorId === userId // Always show own requests
      );
    }
    
    return filteredRequests
      .map(request => ({
        ...request,
        responses: requestResponses[request.id] || request.responses || []
      }))
      .sort((a, b) => {
        // Crisis posts first
        if (a.hasCrisis && !b.hasCrisis) return -1;
        if (!a.hasCrisis && b.hasCrisis) return 1;
        // Then by status (open first)
        if (a.status === 'open' && b.status !== 'open') return -1;
        if (a.status !== 'open' && b.status === 'open') return 1;
        // Then by time
        return b.createdAt - a.createdAt;
      });
  }, [requests, requestResponses, hasSetPreferences, userPreferences, userId]);

  const formatTimeAgo = (timestamp) => {
    const minutes = Math.floor((Date.now() - timestamp) / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  Silent Support
                </h1>
                <div className="flex items-center gap-3">
                  <p className="text-sm text-gray-500 font-medium">Anonymous • Safe • Supportive</p>
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                    isOnline 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-orange-100 text-orange-700'
                  }`}>
                    {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                    {isOnline ? 'Online' : 'Offline'}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setCurrentView('browse')}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                  currentView === 'browse' 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/25 scale-105' 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white/50 hover:shadow-md'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Browse Requests
                  {hasSetPreferences && userPreferences.length > 0 && (
                    <span className="ml-1 px-2 py-1 bg-white/20 rounded-full text-xs">
                      {userPreferences.length} categories
                    </span>
                  )}
                </div>
              </button>
              <button
                onClick={() => setCurrentView('post')}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                  currentView === 'post' 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/25 scale-105' 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-white/50 hover:shadow-md'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Ask for Help
                </div>
              </button>
              <button
                onClick={() => setShowPreferences(true)}
                className="px-4 py-3 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-white/50 hover:shadow-md transition-all duration-300"
                title="Set your helping preferences"
              >
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  <span className="hidden md:inline">Preferences</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Community Context */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 mb-8 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{getCommunityContext.activeRequests}</div>
                  <div className="text-blue-100 text-sm">people need help right now</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{getCommunityContext.helpedToday}</div>
                  <div className="text-blue-100 text-sm">helped today</div>
                </div>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="text-right">
                <div className="text-lg font-semibold">Together we're stronger</div>
                <div className="text-blue-100 text-sm">Every voice matters, every story counts</div>
              </div>
            </div>
          </div>
        </div>

        {/* Post Request View */}
        {currentView === 'post' && (
          <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-3">
                Ask for Help
              </h2>
              <p className="text-gray-600 text-lg">Your voice matters. Share what's on your mind.</p>
            </div>
            
            <div className="space-y-8">
              <div>
                <label className="block text-lg font-semibold text-gray-800 mb-4">
                  Choose a Category
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(CATEGORIES).map(([key, cat]) => {
                    const IconComponent = cat.icon;
                    const isSelected = newRequest.category === key;
                    const canPostInThisCategory = key === newRequest.category ? canPost : true; // Only show restriction for selected category
                    
                    return (
                      <button
                        key={key}
                        onClick={() => setNewRequest(prev => ({ ...prev, category: key }))}
                        className={`p-6 rounded-2xl border-2 transition-all duration-300 text-left ${
                          isSelected 
                            ? `border-transparent bg-gradient-to-br ${cat.color} text-white shadow-lg shadow-${key === 'emotional' ? 'pink' : key === 'academic' ? 'blue' : key === 'social' ? 'green' : 'purple'}-500/25 scale-105` 
                            : `border-gray-200 ${cat.bgColor} hover:border-gray-300 hover:shadow-md hover:scale-102`
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                            isSelected ? 'bg-white/20' : 'bg-white shadow-sm'
                          }`}>
                            <IconComponent className={`w-6 h-6 ${isSelected ? 'text-white' : 'text-gray-600'}`} />
                          </div>
                          <div className="flex-1">
                            <h3 className={`font-semibold text-lg mb-1 ${isSelected ? 'text-white' : 'text-gray-900'}`}>
                              {cat.name}
                            </h3>
                            <p className={`text-sm ${isSelected ? 'text-white/80' : 'text-gray-600'}`}>
                              {cat.description}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-800 mb-4">
                  Type of Help Needed
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {Object.entries(HELP_TYPES).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setNewRequest(prev => ({ ...prev, helpType: key }))}
                      className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                        newRequest.helpType === key
                          ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-md'
                          : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm text-gray-700'
                      }`}
                    >
                      <div className="font-medium">{label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-800 mb-4">
                  Title
                </label>
                <input
                  type="text"
                  value={newRequest.title}
                  onChange={(e) => setNewRequest(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Brief description of what you need help with..."
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 text-lg bg-white/50 backdrop-blur-sm"
                />
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-800 mb-4">
                  Share Your Story
                </label>
                <textarea
                  value={newRequest.description}
                  onChange={(e) => setNewRequest(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Share more details about your situation. The more context you provide, the better help you'll receive..."
                  rows={6}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 text-lg bg-white/50 backdrop-blur-sm resize-none"
                />
              </div>

              <button
                onClick={submitRequest}
                disabled={!newRequest.title.trim() || !newRequest.description.trim() || !canPost || isSubmitting}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-8 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 disabled:scale-100 disabled:shadow-none"
              >
                <div className="flex items-center justify-center gap-3">
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Sharing...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Share Your Request
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </div>
              </button>
              
              {!canPost && (
                <p className="text-red-600 text-sm mt-2 text-center font-medium">
                  Please wait {CATEGORIES[newRequest.category].limit} hours between posts in this category
                </p>
              )}
            </div>
          </div>
        )}

        {/* Browse Requests View */}
        {currentView === 'browse' && (
          <div className="space-y-6">
            {/* Preferences indicator */}
            {hasSetPreferences && userPreferences.length > 0 && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-green-800">
                      Showing requests from your preferred categories
                    </div>
                    <div className="text-sm text-green-600">
                      {userPreferences.map(cat => CATEGORIES[cat].name).join(', ')} + your own requests
                    </div>
                  </div>
                  <button
                    onClick={() => setShowPreferences(true)}
                    className="px-4 py-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition-colors text-sm font-medium"
                  >
                    Change
                  </button>
                </div>
              </div>
            )}
            
            {loading ? (
              <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl p-12 text-center border border-white/20">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse-gentle">
                  <Sparkles className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Loading requests...</h3>
                <p className="text-gray-600 text-lg">Connecting to the community</p>
              </div>
            ) : visibleRequests.length === 0 ? (
              <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl p-12 text-center border border-white/20">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <MessageCircle className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  {hasSetPreferences && userPreferences.length > 0 
                    ? 'No requests in your preferred categories yet' 
                    : 'No requests yet'
                  }
                </h3>
                <p className="text-gray-600 text-lg mb-6">
                  {hasSetPreferences && userPreferences.length > 0 
                    ? 'Check back later or adjust your preferences to see more requests.' 
                    : 'Be the first to ask for help or check back later.'
                  }
                </p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setCurrentView('post')}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
                  >
                    <div className="flex items-center gap-2">
                      <Plus className="w-5 h-5" />
                      Ask for Help
                    </div>
                  </button>
                  {hasSetPreferences && userPreferences.length > 0 && (
                    <button
                      onClick={() => setShowPreferences(true)}
                      className="px-8 py-3 rounded-xl border-2 border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all duration-300 font-semibold"
                    >
                      <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Change Preferences
                      </div>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              visibleRequests.map((request, index) => (
                <RequestCard
                  key={request.id}
                  request={request}
                  userId={userId}
                  onRespond={setSelectedRequest}
                  onReport={reportContent}
                  onMarkResolved={markResolved}
                  onWithdraw={withdrawRequest}
                  onEdit={setEditingRequest}
                  onShowFollowUp={setShowFollowUp}
                  index={index}
                />
              ))
            )}
          </div>
        )}
      </main>

      {/* Response Modal */}
      {selectedRequest && (
        <ResponseModal
          request={selectedRequest}
          responseText={responseText}
          setResponseText={setResponseText}
          onSubmit={submitResponse}
          onClose={() => setSelectedRequest(null)}
        />
      )}

      {/* Preferences Modal */}
      {showPreferences && (
        <PreferencesModal
          userPreferences={userPreferences}
          setUserPreferences={setUserPreferences}
          onSave={(preferences) => {
            setUserPreferences(preferences);
            setHasSetPreferences(true);
            localStorage.setItem('silent-support-preferences', JSON.stringify(preferences));
            setShowPreferences(false);
          }}
          onClose={() => {
            // Allow closing without setting preferences
            setShowPreferences(false);
            setHasSetPreferences(true);
          }}
        />
      )}

      {/* Follow-up Modal */}
      {showFollowUp && (
        <>
          {console.log('Rendering FollowUpModal for request ID:', showFollowUp)}
          {console.log('Available requests:', visibleRequests.map(r => ({ id: r.id, title: r.title })))}
          <FollowUpModal
            request={visibleRequests.find(r => r.id === showFollowUp)}
            followUpText={followUpText}
            setFollowUpText={setFollowUpText}
            onSubmit={(requestId, text) => {
              console.log('Follow-up submitted:', { requestId, text });
              submitFollowUp(requestId, text);
              setFollowUpText('');
              setShowFollowUp(null);
            }}
            onClose={() => {
              console.log('Follow-up modal closed');
              setShowFollowUp(null);
              setFollowUpText('');
            }}
          />
        </>
      )}

      {/* Helper Reflection Modal */}
      {showReflection && (
        <ReflectionModal
          onSave={saveReflection}
          onClose={() => setShowReflection(false)}
        />
      )}
    </div>
  );
}

// Request Card Component
function RequestCard({ request, userId, onRespond, onReport, onMarkResolved, onWithdraw, onEdit, onShowFollowUp, index }) {
  const CategoryIcon = CATEGORIES[request.category].icon;
  const categoryConfig = CATEGORIES[request.category];
  const isOwner = request.authorId === userId;
  const canWithdraw = isOwner && request.responses.length === 0;

  // Debug logging
  console.log('RequestCard - Request ID:', request.id);
  console.log('RequestCard - Responses:', request.responses);
  console.log('RequestCard - Is Owner:', isOwner);
  console.log('RequestCard - Can Withdraw:', canWithdraw);

  return (
    <div 
      className={`bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl p-8 border border-white/20 transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] ${
        request.hasCrisis ? 'ring-2 ring-red-500 ring-opacity-50' : ''
      }`}
      style={{
        animationDelay: `${index * 100}ms`,
        animation: 'fadeInUp 0.6s ease-out forwards'
      }}
    >
      {request.hasCrisis && (
        <div className="flex items-center gap-3 bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-3 rounded-2xl mb-6 shadow-lg">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold">Crisis Support Needed</div>
            <div className="text-red-100 text-sm">This request needs immediate attention</div>
          </div>
        </div>
      )}
      
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg bg-gradient-to-br ${categoryConfig.color}`}>
            <CategoryIcon className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="font-semibold text-gray-900 text-lg">{categoryConfig.name}</span>
              <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
              <span className="text-gray-600 font-medium">{HELP_TYPES[request.helpType]}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>{formatTimeAgo(request.createdAt)}</span>
              {request.responses.length > 0 && (
                <>
                  <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4" />
                    {request.responses.filter(r => !r.isHidden).length} responses
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <StatusBadge status={request.status} />
          {!isOwner && (
            <button
              onClick={() => onReport(request.id)}
              className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all duration-300 flex items-center justify-center group"
              title="Report inappropriate content"
            >
              <Flag className="w-4 h-4 group-hover:scale-110 transition-transform" />
            </button>
          )}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="font-bold text-xl text-gray-900 mb-3 leading-relaxed">{request.title}</h3>
        <p className="text-gray-700 text-lg leading-relaxed">{request.description}</p>
      </div>

      {/* Responses */}
      {request.responses && request.responses.length > 0 && (
        <div className="border-t border-gray-200 pt-6 space-y-4 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-900">
              Community Responses ({request.responses.filter(r => !r.isHidden).length})
            </span>
          </div>
          {request.responses
            .filter(response => !response.isHidden)
            .map(response => {
              console.log('Rendering response:', response);
              return (
                <ResponseItem
                  key={response.id}
                  response={response}
                  onReport={() => onReport(request.id, response.id)}
                />
              );
            })}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 pt-6 border-t border-gray-200">
        {!isOwner && request.status === 'open' && (
          <button
            onClick={() => onRespond(request)}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
          >
            <div className="flex items-center justify-center gap-2">
              <Send className="w-5 h-5" />
              Offer Help
            </div>
          </button>
        )}
        
        {/* Show follow-up button when there are responses and conversation is active */}
        {request.responses && request.responses.length > 0 && request.status !== 'resolved' && (
          <button
            onClick={() => {
              console.log('FOLLOW-UP BUTTON CLICKED!', request.id);
              onShowFollowUp(request.id);
            }}
            className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-orange-600 hover:to-red-600 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
          >
            <div className="flex items-center justify-center gap-2">
              <Plus className="w-5 h-5" />
              Continue Chat
            </div>
          </button>
        )}
        
        {isOwner && request.status === 'in-progress' && (
          <button
            onClick={() => onMarkResolved(request.id)}
            className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
          >
            <div className="flex items-center justify-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Mark as Helped
            </div>
          </button>
        )}
        
        {canWithdraw && (
          <button
            onClick={() => onWithdraw(request.id)}
            className="px-6 py-3 rounded-xl border-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-all duration-300 font-semibold"
          >
            <div className="flex items-center gap-2">
              <X className="w-4 h-4" />
              Withdraw
            </div>
          </button>
        )}
      </div>
    </div>
  );
}

// Response Item Component (with debugging)
function ResponseItem({ response, onReport }) {
  console.log('ResponseItem - Response:', response);
  console.log('ResponseItem - Is Follow-up:', response.isFollowUp);
  
  return (
    <div className={`rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-all duration-300 ${
      response.isFollowUp 
        ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200' 
        : 'bg-gradient-to-r from-gray-50 to-blue-50'
    }`}>
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            response.isFollowUp 
              ? 'bg-gradient-to-br from-yellow-500 to-orange-500' 
              : 'bg-gradient-to-br from-blue-500 to-purple-500'
          }`}>
            {response.isFollowUp ? (
              <Plus className="w-5 h-5 text-white" />
            ) : (
              <Heart className="w-5 h-5 text-white" />
            )}
          </div>
          <div>
            <span className="font-semibold text-gray-900">
              {response.isFollowUp ? 'Follow-up Question' : 'Anonymous Helper'}
            </span>
            <div className="text-sm text-gray-500 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatTimeAgo(response.createdAt)}
            </div>
          </div>
        </div>
        <button
          onClick={onReport}
          className="w-8 h-8 rounded-lg bg-white hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all duration-300 flex items-center justify-center group"
          title="Report inappropriate response"
        >
          <Flag className="w-3 h-3 group-hover:scale-110 transition-transform" />
        </button>
      </div>
      <p className="text-gray-700 leading-relaxed text-lg">{response.text}</p>
      
      {response.isFollowUp && (
        <div className="mt-3 text-sm text-orange-600 font-medium flex items-center gap-1">
          <MessageCircle className="w-4 h-4" />
          This is a follow-up question - conversation continues
        </div>
      )}
    </div>
  );
}

// Status Badge Component
function StatusBadge({ status }) {
  const styles = {
    open: {
      bg: 'bg-gradient-to-r from-blue-500 to-blue-600',
      text: 'text-white',
      icon: Zap
    },
    'in-progress': {
      bg: 'bg-gradient-to-r from-yellow-500 to-orange-500',
      text: 'text-white',
      icon: Clock
    },
    resolved: {
      bg: 'bg-gradient-to-r from-green-500 to-emerald-500',
      text: 'text-white',
      icon: CheckCircle
    }
  };

  const config = styles[status];
  const IconComponent = config.icon;

  return (
    <div className={`px-4 py-2 rounded-xl font-semibold text-sm shadow-lg ${config.bg} ${config.text} flex items-center gap-2`}>
      <IconComponent className="w-4 h-4" />
      {status === 'in-progress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1)}
    </div>
  );
}

// Response Modal Component
function ResponseModal({ request, responseText, setResponseText, onSubmit, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/20">
        <div className="p-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-2">
                Offer Your Support
              </h3>
              <p className="text-gray-600">Your words can make a real difference in someone's life.</p>
            </div>
            <button 
              onClick={onClose} 
              className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-700 transition-all duration-300 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-8 border border-blue-100">
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${CATEGORIES[request.category].color}`}>
                {React.createElement(CATEGORIES[request.category].icon, { className: "w-6 h-6 text-white" })}
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg text-gray-900 mb-2">{request.title}</h4>
                <p className="text-gray-700 leading-relaxed">{request.description}</p>
                <div className="flex items-center gap-2 mt-3 text-sm text-gray-500">
                  <span className="font-medium">{CATEGORIES[request.category].name}</span>
                  <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                  <span>{HELP_TYPES[request.helpType]}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <label className="block text-lg font-semibold text-gray-800 mb-4">
              Your Response
            </label>
            <textarea
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder="Share your advice, resources, or support. Be kind, be helpful, be human..."
              rows={6}
              className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 text-lg bg-white/70 backdrop-blur-sm resize-none"
            />
          </div>

          <div className="flex gap-4">
            <button
              onClick={onSubmit}
              disabled={!responseText.trim()}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-8 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 disabled:scale-100"
            >
              <div className="flex items-center justify-center gap-3">
                <Send className="w-5 h-5" />
                Send Support
                <Heart className="w-5 h-5" />
              </div>
            </button>
            <button
              onClick={onClose}
              className="px-8 py-4 rounded-xl border-2 border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all duration-300 font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Preferences Modal Component
function PreferencesModal({ userPreferences, setUserPreferences, onSave, onClose }) {
  const [selectedCategories, setSelectedCategories] = useState(userPreferences || []);

  const toggleCategory = (categoryKey) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryKey)) {
        return prev.filter(cat => cat !== categoryKey);
      } else {
        return [...prev, categoryKey];
      }
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl max-w-2xl w-full shadow-2xl border border-white/20">
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-3">
              What would you like to help with?
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Choose the categories where you feel comfortable offering support. 
              You'll only see requests from these categories. You can change this anytime.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {Object.entries(CATEGORIES).map(([key, cat]) => {
              const IconComponent = cat.icon;
              const isSelected = selectedCategories.includes(key);
              
              return (
                <button
                  key={key}
                  onClick={() => toggleCategory(key)}
                  className={`p-6 rounded-2xl border-2 transition-all duration-300 text-left ${
                    isSelected 
                      ? `border-transparent bg-gradient-to-br ${cat.color} text-white shadow-lg scale-105` 
                      : `border-gray-200 ${cat.bgColor} hover:border-gray-300 hover:shadow-md hover:scale-102`
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      isSelected ? 'bg-white/20' : 'bg-white shadow-sm'
                    }`}>
                      <IconComponent className={`w-6 h-6 ${isSelected ? 'text-white' : 'text-gray-600'}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-semibold text-lg mb-1 ${isSelected ? 'text-white' : 'text-gray-900'}`}>
                        {cat.name}
                      </h3>
                      <p className={`text-sm ${isSelected ? 'text-white/80' : 'text-gray-600'}`}>
                        {cat.description}
                      </p>
                    </div>
                    {isSelected && (
                      <CheckCircle className="w-6 h-6 text-white" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-blue-50 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-700">
                <strong>Tip:</strong> You can select multiple categories or none at all. 
                If you don't select any, you'll see all requests. You can always change your preferences later.
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => onSave(selectedCategories)}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-8 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
            >
              <div className="flex items-center justify-center gap-3">
                <CheckCircle className="w-5 h-5" />
                Save Preferences
                {selectedCategories.length > 0 && (
                  <span className="bg-white/20 px-2 py-1 rounded-full text-sm">
                    {selectedCategories.length} selected
                  </span>
                )}
              </div>
            </button>
            <button
              onClick={onClose}
              className="px-8 py-4 rounded-xl border-2 border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all duration-300 font-semibold"
            >
              Skip for now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Simple Follow-up Modal (GUARANTEED TO WORK)
function FollowUpModal({ request, followUpText, setFollowUpText, onSubmit, onClose }) {
  console.log('FollowUpModal: Rendering with request:', request);
  
  if (!request) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md">
          <h3 className="text-lg font-bold mb-4">Error: No request found</h3>
          <button onClick={onClose} className="bg-red-500 text-white px-4 py-2 rounded">
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold">Add Follow-up Message</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h4 className="font-semibold mb-2">{request.title}</h4>
          <p className="text-gray-700 text-sm">{request.description}</p>
          
          {request.responses && request.responses.length > 0 && (
            <div className="mt-4">
              <div className="text-sm font-semibold text-gray-600 mb-2">
                Previous responses ({request.responses.length}):
              </div>
              {request.responses.slice(-2).map((resp, idx) => (
                <div key={idx} className="bg-white rounded p-2 mb-2 text-sm">
                  <strong>{resp.isFollowUp ? 'Follow-up:' : 'Helper:'}</strong> {resp.text}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">Your follow-up message:</label>
          <textarea
            value={followUpText}
            onChange={(e) => setFollowUpText(e.target.value)}
            placeholder="Type your follow-up question or response..."
            rows={4}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              console.log('SUBMITTING FOLLOW-UP:', followUpText);
              onSubmit(request.id, followUpText);
            }}
            disabled={!followUpText.trim()}
            className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 font-semibold"
          >
            Send Follow-up
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
function ReflectionModal({ onSave, onClose }) {
  const feelings = [
    { 
      key: 'grounded', 
      label: 'Grounded', 
      description: 'I feel centered and helpful',
      color: 'from-green-500 to-emerald-500',
      icon: '🌱'
    },
    { 
      key: 'helpful', 
      label: 'Helpful', 
      description: 'I made a positive difference',
      color: 'from-blue-500 to-cyan-500',
      icon: '✨'
    },
    { 
      key: 'heavy', 
      label: 'Emotionally Heavy', 
      description: 'This affected me deeply',
      color: 'from-orange-500 to-red-500',
      icon: '💭'
    },
    { 
      key: 'neutral', 
      label: 'Neutral', 
      description: 'Just another interaction',
      color: 'from-gray-500 to-slate-500',
      icon: '😌'
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 z-50">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl max-w-lg w-full shadow-2xl border border-white/20">
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-3">
              How are you feeling?
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Helping others can be emotionally intense. Your wellbeing matters to us. 
              This stays private and helps us understand helper experiences.
            </p>
          </div>
          
          <div className="space-y-3 mb-8">
            {feelings.map(feeling => (
              <button
                key={feeling.key}
                onClick={() => onSave(feeling.key)}
                className={`w-full text-left p-4 rounded-2xl border-2 border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-300 group hover:scale-105`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feeling.color} flex items-center justify-center text-xl shadow-lg group-hover:scale-110 transition-transform`}>
                    {feeling.icon}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 text-lg">{feeling.label}</div>
                    <div className="text-gray-600">{feeling.description}</div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 transition-all" />
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={onClose}
            className="w-full text-gray-500 hover:text-gray-700 font-medium py-3 transition-colors"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}

function formatTimeAgo(timestamp) {
  const minutes = Math.floor((Date.now() - timestamp) / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default App;