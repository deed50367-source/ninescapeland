import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, Send, ArrowLeft, Clock, User, Bot, 
  Loader2, RefreshCw, Search, CheckCircle, XCircle,
  Circle, CheckCheck, AlertCircle, Zap, Plus, Trash2, Edit2, Save, X,
  Monitor, Smartphone, Tablet, Globe, MapPin, Link, ExternalLink, BarChart3
} from 'lucide-react';
import AdminStatsPanel from '@/components/AdminStatsPanel';
import { ChatSessionIdentity } from '@/components/admin/ChatSessionIdentity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { supabase } from '@/integrations/supabase/client';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { useCurrentUserPermissions } from '@/hooks/useUserPermissions';
import { toast } from 'sonner';
import { MessageLinkWarning } from '@/components/admin/MessageLinkWarning';

interface QuickReplyTemplate {
  id: string;
  title: string;
  content: string;
  category: string | null;
  sort_order: number;
}

interface ChatSession {
  session_id: string;
  last_message: string;
  last_message_time: string;
  message_count: number;
  has_unread: boolean;
  status: 'new' | 'in_progress' | 'resolved' | 'closed';
  notes?: string;
}

interface CustomerMetadata {
  customer_ip?: string;
  customer_country?: string;
  customer_city?: string;
  customer_device?: string;
  customer_browser?: string;
  customer_os?: string;
  customer_language?: string;
  customer_timezone?: string;
  page_url?: string;
  referrer?: string;
  created_at?: string;
}

interface ChatMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  is_ai_response: boolean;
  is_staff_reply: boolean;
  created_at: string;
}

interface SessionStatus {
  customer_ip?: string | null;
  session_id: string;
  status: string;
  notes: string | null;
}

const STATUS_CONFIG = {
  new: { label: 'New message', color: 'bg-red-500', icon: Circle },
  in_progress: { label: 'Processing', color: 'bg-yellow-500', icon: AlertCircle },
  resolved: { label: 'Resolved', color: 'bg-green-500', icon: CheckCircle },
  closed: { label: 'Closed', color: 'bg-gray-500', icon: CheckCheck },
};

const AdminCustomerService = () => {
  const navigate = useNavigate();
  const { user, hasAdminRole, hasStaffRole, isLoading: adminLoading } = useAdminAuth();
  const { hasPermission, isLoading: permLoading } = useCurrentUserPermissions(user?.id, true);
  const authLoading = adminLoading || permLoading;
  // Access is granted by role or by the customer-service module permission.
  const isAdmin = hasAdminRole || hasStaffRole || hasPermission('customer_service');
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [replyText, setReplyText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sessionStatuses, setSessionStatuses] = useState<Map<string, SessionStatus>>(new Map());
  const [sessionNotes, setSessionNotes] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Quick reply templates state
  const [templates, setTemplates] = useState<QuickReplyTemplate[]>([]);
  const [showTemplateManager, setShowTemplateManager] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<QuickReplyTemplate | null>(null);
  const [newTemplate, setNewTemplate] = useState({ title: '', content: '', category: '' });
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [customerMetadata, setCustomerMetadata] = useState<CustomerMetadata | null>(null);
  const [showCustomerInfo, setShowCustomerInfo] = useState(true);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate('/admin/login');
    }
  }, [authLoading, isAdmin, navigate]);

  // Fetch session statuses from chat_sessions table
  const fetchSessionStatuses = useCallback(async () => {
    try {
      const { data, error } = hasAdminRole
        ? await supabase.from('chat_sessions').select('session_id, status, notes, customer_ip')
        : await supabase.from('chat_sessions').select('session_id, status, notes');

      if (error) throw error;

      const statusMap = new Map<string, SessionStatus>();
      data?.forEach((item) => {
        statusMap.set(item.session_id, item as SessionStatus);
      });
      setSessionStatuses(statusMap);
    } catch (error) {
      console.error('Error fetching session statuses:', error);
    }
  }, [hasAdminRole]);

  // Fetch chat sessions
  const fetchSessions = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('session_id, content, created_at, is_staff_reply')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Also fetch statuses
      await fetchSessionStatuses();

      // Group by session and get latest message
      const sessionMap = new Map<string, ChatSession>();
      
      data?.forEach((msg) => {
        if (!sessionMap.has(msg.session_id)) {
          const statusInfo = sessionStatuses.get(msg.session_id);
          sessionMap.set(msg.session_id, {
            session_id: msg.session_id,
            last_message: msg.content,
            last_message_time: msg.created_at,
            message_count: 1,
            has_unread: !msg.is_staff_reply,
            status: (statusInfo?.status as ChatSession['status']) || 'new',
            notes: statusInfo?.notes || undefined
          });
        } else {
          const session = sessionMap.get(msg.session_id);
          if (!session) return;
          session.message_count += 1;
          if (!msg.is_staff_reply && session.has_unread === false) {
            session.has_unread = true;
          }
        }
      });

      // Apply status from sessionStatuses
      sessionMap.forEach((session, sessionId) => {
        const statusInfo = sessionStatuses.get(sessionId);
        if (statusInfo) {
          session.status = statusInfo.status as ChatSession['status'];
          session.notes = statusInfo.notes || undefined;
        }
      });

      setSessions(Array.from(sessionMap.values()));
    } catch (error) {
      console.error('Error fetching sessions:', error);
      toast.error('Failed to load chat sessions');
    } finally {
      setIsLoading(false);
    }
  }, [fetchSessionStatuses, sessionStatuses]);

  // Fetch quick reply templates
  const fetchTemplates = useCallback(async () => {
    setIsLoadingTemplates(true);
    try {
      const { data, error } = await supabase
        .from('quick_reply_templates')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setTemplates((data || []) as QuickReplyTemplate[]);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setIsLoadingTemplates(false);
    }
  }, []);

  // Add new template
  const addTemplate = async () => {
    if (!newTemplate.title.trim() || !newTemplate.content.trim()) {
      toast.error('Enter template title and content');
      return;
    }

    try {
      const { error } = await supabase
        .from('quick_reply_templates')
        .insert({
          title: newTemplate.title.trim(),
          content: newTemplate.content.trim(),
          category: newTemplate.category.trim() || null,
          sort_order: templates.length
        });

      if (error) throw error;
      
      setNewTemplate({ title: '', content: '', category: '' });
      fetchTemplates();
      toast.success('Template added');
    } catch (error) {
      console.error('Error adding template:', error);
      toast.error('Failed to add template');
    }
  };

  // Update template
  const updateTemplate = async (template: QuickReplyTemplate) => {
    try {
      const { error } = await supabase
        .from('quick_reply_templates')
        .update({
          title: template.title,
          content: template.content,
          category: template.category
        })
        .eq('id', template.id);

      if (error) throw error;
      
      setEditingTemplate(null);
      fetchTemplates();
      toast.success('Template updated');
    } catch (error) {
      console.error('Error updating template:', error);
      toast.error('Failed to update template');
    }
  };

  // Delete template
  const deleteTemplate = async (id: string) => {
    try {
      const { error } = await supabase
        .from('quick_reply_templates')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      fetchTemplates();
      toast.success('Template deleted');
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Failed to delete template');
    }
  };

  // Use template
  const useTemplate = (content: string) => {
    setReplyText(content);
  };

  useEffect(() => {
    if (isAdmin) {
      fetchSessionStatuses().then(() => fetchSessions());
      fetchTemplates();
    }
  }, [isAdmin]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!isAdmin) return;

    const channel = supabase
      .channel('chat-messages-admin')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages'
        },
        (payload) => {
          const newMessage = payload.new as ChatMessage;
          
          // Update sessions list
          fetchSessions();
          
          // Update messages if viewing this session
          if (newMessage.session_id === selectedSession) {
            setMessages(prev => [...prev, newMessage]);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_sessions'
        },
        () => {
          fetchSessionStatuses();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isAdmin, selectedSession, fetchSessions, fetchSessionStatuses]);

  // Fetch messages for selected session
  const fetchMessages = useCallback(async (sessionId: string) => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages((data || []) as ChatMessage[]);
      
      // Load session notes
      const statusInfo = sessionStatuses.get(sessionId);
      setSessionNotes(statusInfo?.notes || '');
      
      // Fetch customer metadata
      const { data: sessionData, error: sessionError } = await supabase
        .from('chat_sessions')
        .select('customer_ip, customer_country, customer_city, customer_device, customer_browser, customer_os, customer_language, customer_timezone, page_url, referrer, created_at')
        .eq('session_id', sessionId)
        .single();
      
      if (!sessionError && sessionData) {
        setCustomerMetadata(sessionData as CustomerMetadata);
      } else {
        setCustomerMetadata(null);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
    }
  }, [sessionStatuses]);

  useEffect(() => {
    if (selectedSession) {
      fetchMessages(selectedSession);
    }
  }, [selectedSession, fetchMessages]);

  // Update session status
  const updateSessionStatus = async (sessionId: string, newStatus: string) => {
    setIsUpdatingStatus(true);
    try {
      // Check if session exists in chat_sessions table
      const existingStatus = sessionStatuses.get(sessionId);
      
      if (existingStatus) {
        // Update existing
        const { error } = await supabase
          .from('chat_sessions')
          .update({ 
            status: newStatus, 
            updated_at: new Date().toISOString() 
          })
          .eq('session_id', sessionId);

        if (error) throw error;
      } else {
        // Insert new
        const { error } = await supabase
          .from('chat_sessions')
          .insert({ 
            session_id: sessionId, 
            status: newStatus 
          });

        if (error) throw error;
      }

      // Update local state
      setSessionStatuses(prev => {
        const newMap = new Map(prev);
        newMap.set(sessionId, { 
          session_id: sessionId, 
          status: newStatus, 
          notes: existingStatus?.notes || null 
        });
        return newMap;
      });

      // Update sessions list
      setSessions(prev => prev.map(s => 
        s.session_id === sessionId 
          ? { ...s, status: newStatus as ChatSession['status'] }
          : s
      ));

      toast.success('Status updated');
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Save session notes
  const saveSessionNotes = async () => {
    if (!selectedSession) return;
    
    setIsUpdatingStatus(true);
    try {
      const existingStatus = sessionStatuses.get(selectedSession);
      
      if (existingStatus) {
        const { error } = await supabase
          .from('chat_sessions')
          .update({ 
            notes: sessionNotes, 
            updated_at: new Date().toISOString() 
          })
          .eq('session_id', selectedSession);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('chat_sessions')
          .insert({ 
            session_id: selectedSession, 
            status: 'new',
            notes: sessionNotes 
          });

        if (error) throw error;
      }

      // Update local state
      setSessionStatuses(prev => {
        const newMap = new Map(prev);
        const existing = prev.get(selectedSession);
        newMap.set(selectedSession, { 
          session_id: selectedSession, 
          status: existing?.status || 'new', 
          notes: sessionNotes 
        });
        return newMap;
      });

      toast.success('Note saved');
    } catch (error) {
      console.error('Error saving notes:', error);
      toast.error('Failed to save note');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Send reply
  const sendReply = async () => {
    if (!replyText.trim() || !selectedSession || isSending) return;

    setIsSending(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase.from('chat_messages').insert({
        session_id: selectedSession,
        role: 'assistant',
        content: replyText.trim(),
        is_ai_response: false,
        is_staff_reply: true,
        replied_by: user?.id
      });

      if (error) throw error;

      // Auto update status to in_progress if it's new
      const currentStatus = sessionStatuses.get(selectedSession);
      if (!currentStatus || currentStatus.status === 'new') {
        await updateSessionStatus(selectedSession, 'in_progress');
      }

      setReplyText('');
      toast.success('Reply sent');
    } catch (error) {
      console.error('Error sending reply:', error);
      toast.error('Failed to send reply');
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendReply();
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (hours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const getSessionStatus = (sessionId: string): ChatSession['status'] => {
    const statusInfo = sessionStatuses.get(sessionId);
    return (statusInfo?.status as ChatSession['status']) || 'new';
  };

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = session.session_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      session.last_message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (hasAdminRole && (sessionStatuses.get(session.session_id)?.customer_ip || '').includes(searchQuery.trim()));
    
    const sessionStatus = getSessionStatus(session.session_id);
    const matchesStatus = statusFilter === 'all' || sessionStatus === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Sort sessions: new first, then by last message time
  const sortedSessions = [...filteredSessions].sort((a, b) => {
    const statusA = getSessionStatus(a.session_id);
    const statusB = getSessionStatus(b.session_id);
    
    // Priority: new > in_progress > resolved > closed
    const statusPriority = { new: 0, in_progress: 1, resolved: 2, closed: 3 };
    const priorityDiff = statusPriority[statusA] - statusPriority[statusB];
    
    if (priorityDiff !== 0) return priorityDiff;
    
    // Same status, sort by time
    return new Date(b.last_message_time).getTime() - new Date(a.last_message_time).getTime();
  });

  const statusCounts = {
    all: sessions.length,
    new: sessions.filter(s => getSessionStatus(s.session_id) === 'new').length,
    in_progress: sessions.filter(s => getSessionStatus(s.session_id) === 'in_progress').length,
    resolved: sessions.filter(s => getSessionStatus(s.session_id) === 'resolved').length,
    closed: sessions.filter(s => getSessionStatus(s.session_id) === 'closed').length,
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin/assets')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Customer Service</h1>
              <p className="text-sm text-muted-foreground">
                {statusCounts.new} New message · {statusCounts.in_progress} Processing
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => { fetchSessionStatuses(); fetchSessions(); }}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Stats Panel */}
        <AdminStatsPanel />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:h-[max(860px,calc(100dvh-360px))]">
          {/* Sessions List */}
          <div className="lg:col-span-1 min-h-0 h-[480px] lg:h-auto border rounded-lg bg-card overflow-hidden flex flex-col">
            <div className="p-4 border-b space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search ID, IP or message..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              
              {/* Status Filter */}
              <div className="flex flex-wrap gap-1">
                {Object.entries({ all: 'All', ...Object.fromEntries(Object.entries(STATUS_CONFIG).map(([k, v]) => [k, v.label])) }).map(([key, label]) => (
                  <Button
                    key={key}
                    variant={statusFilter === key ? 'default' : 'outline'}
                    size="sm"
                    className="text-xs h-7 px-2"
                    onClick={() => setStatusFilter(key)}
                  >
                    {label}
                    <Badge variant="secondary" className="ml-1 h-4 px-1 text-[10px]">
                      {statusCounts[key as keyof typeof statusCounts]}
                    </Badge>
                  </Button>
                ))}
              </div>
            </div>
            
            <ScrollArea className="flex-1 min-w-0 [&_[data-radix-scroll-area-viewport]>div]:!block">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : sortedSessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No conversations yet</p>
                </div>
              ) : (
                <div className="divide-y">
                  {sortedSessions.map((session) => {
                    const status = getSessionStatus(session.session_id);
                    const StatusIcon = STATUS_CONFIG[status]?.icon || Circle;
                    
                    return (
                      <Button
                        key={session.session_id}
                        onClick={() => setSelectedSession(session.session_id)}
                        variant="ghost"
                      className={`h-auto w-full min-w-0 block rounded-none whitespace-normal p-4 text-left hover:bg-muted/50 transition-colors ${
                          selectedSession === session.session_id ? 'bg-muted' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <StatusIcon className={`w-3 h-3 ${
                                status === 'new' ? 'text-red-500' :
                                status === 'in_progress' ? 'text-yellow-500' :
                                status === 'resolved' ? 'text-green-500' :
                                'text-gray-500'
                              }`} />
                              <span className="font-medium text-sm">Visitor session</span>
                              {status === 'new' && (
                                <Badge variant="destructive" className="h-5 text-xs">
                                  New
                                </Badge>
                              )}
                            </div>
                            <div className="mt-2">
                            <ChatSessionIdentity sessionId={session.session_id} ip={sessionStatuses.get(session.session_id)?.customer_ip} canViewIp={hasAdminRole} />
                          </div>
                          <p className="text-sm text-muted-foreground truncate mt-1">
                              {session.last_message}
                            </p>
                          </div>
                          <div className="text-xs text-muted-foreground whitespace-nowrap">
                            {formatTime(session.last_message_time)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${STATUS_CONFIG[status]?.color} text-white border-0`}
                          >
                            {STATUS_CONFIG[status]?.label}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {session.message_count} Messages
                          </Badge>
                        </div>
                      </Button>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Chat Window */}
          <div className="lg:col-span-2 min-h-0 min-w-0 border rounded-lg bg-card overflow-hidden flex flex-col">
            {selectedSession ? (
              <>
                {/* Chat Header with Status Control */}
                <div className="p-4 border-b bg-muted/30">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <ChatSessionIdentity sessionId={selectedSession} ip={sessionStatuses.get(selectedSession)?.customer_ip} canViewIp={hasAdminRole} />
                        <p className="text-xs text-muted-foreground">
                          {messages.length}  messages
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {/* Customer Info Toggle */}
                      <Button
                        variant={showCustomerInfo ? "default" : "outline"}
                        size="sm"
                        className="h-9 gap-1"
                        onClick={() => setShowCustomerInfo(!showCustomerInfo)}
                      >
                        <User className="w-3 h-3" />
                        Customer info
                      </Button>
                      
                      {/* Status Selector */}
                      <Select
                        value={getSessionStatus(selectedSession)}
                        onValueChange={(value) => updateSessionStatus(selectedSession, value)}
                        disabled={isUpdatingStatus}
                      >
                        <SelectTrigger className="w-[130px] h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                            <SelectItem key={key} value={key}>
                              <div className="flex items-center gap-2">
                                <config.icon className={`w-3 h-3 ${
                                  key === 'new' ? 'text-red-500' :
                                  key === 'in_progress' ? 'text-yellow-500' :
                                  key === 'resolved' ? 'text-green-500' :
                                  'text-gray-500'
                                }`} />
                                {config.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setSelectedSession(null)}
                        className="lg:hidden"
                      >
                        <XCircle className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Session Notes */}
                  <div className="mt-3 flex gap-2">
                    <Input
                      placeholder="Add note..."
                      value={sessionNotes}
                      onChange={(e) => setSessionNotes(e.target.value)}
                      className="flex-1 h-8 text-sm"
                    />
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={saveSessionNotes}
                      disabled={isUpdatingStatus}
                      className="h-8"
                    >
                      Save note
                    </Button>
                  </div>
                </div>

                {/* Customer Info Panel */}
                {showCustomerInfo && customerMetadata && (
                  <div className="border-b bg-gradient-to-r from-muted/50 to-muted/30 p-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {/* Device Info */}
                      <div className="flex items-start gap-2">
                        {customerMetadata.customer_device === 'Mobile' ? (
                          <Smartphone className="w-4 h-4 text-muted-foreground mt-0.5" />
                        ) : customerMetadata.customer_device === 'Tablet' ? (
                          <Tablet className="w-4 h-4 text-muted-foreground mt-0.5" />
                        ) : (
                          <Monitor className="w-4 h-4 text-muted-foreground mt-0.5" />
                        )}
                        <div>
                          <p className="text-xs text-muted-foreground">Device</p>
                          <p className="text-sm font-medium">{customerMetadata.customer_device || 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground">
                            {customerMetadata.customer_os} · {customerMetadata.customer_browser}
                          </p>
                        </div>
                      </div>
                      
                      {/* Language & Timezone */}
                      <div className="flex items-start gap-2">
                        <Globe className="w-4 h-4 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="text-xs text-muted-foreground">Language/Timezone</p>
                          <p className="text-sm font-medium">{customerMetadata.customer_language || 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[150px]" title={customerMetadata.customer_timezone}>
                            {customerMetadata.customer_timezone || 'Unknown'}
                          </p>
                        </div>
                      </div>
                      
                      {/* Page URL */}
                      <div className="flex items-start gap-2">
                        <Link className="w-4 h-4 text-muted-foreground mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-muted-foreground">Source page</p>
                          {customerMetadata.page_url ? (
                            <a 
                              href={customerMetadata.page_url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-sm font-medium text-primary hover:underline flex items-center gap-1"
                            >
                              <span className="truncate max-w-[120px]">
                                {new URL(customerMetadata.page_url).pathname}
                              </span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          ) : (
                            <p className="text-sm font-medium">Unknown</p>
                          )}
                          {customerMetadata.referrer && (
                            <p className="text-xs text-muted-foreground truncate max-w-[150px]" title={customerMetadata.referrer}>
                              From: {customerMetadata.referrer}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      {/* Session Time */}
                      <div className="flex items-start gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground mt-0.5" />
                        <div>
                          <p className="text-xs text-muted-foreground">Session time</p>
                          <p className="text-sm font-medium">
                            {customerMetadata.created_at 
                              ? new Date(customerMetadata.created_at).toLocaleString('zh-CN', { 
                                  month: 'short', 
                                  day: 'numeric',
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })
                              : 'Unknown'
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Messages */}
                <ScrollArea aria-label="Conversation messages" className="h-[480px] shrink-0 lg:h-0 lg:min-h-[380px] lg:flex-1 lg:shrink p-4">
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === 'user' ? 'justify-start' : 'justify-end'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                            message.role === 'user'
                              ? 'bg-muted text-foreground rounded-bl-md'
                              : message.is_staff_reply
                              ? 'bg-green-500 text-white rounded-br-md'
                              : 'bg-primary text-primary-foreground rounded-br-md'
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          {message.role === 'user' && <MessageLinkWarning content={message.content} />}
                          <div className={`flex items-center gap-1 mt-1 text-[10px] ${
                            message.role === 'user' 
                              ? 'text-muted-foreground' 
                              : 'text-white/70'
                          }`}>
                            {message.is_ai_response && <Bot className="w-3 h-3" />}
                            {message.is_staff_reply && <CheckCircle className="w-3 h-3" />}
                            <span>
                              {new Date(message.created_at).toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                {/* Reply Input with Quick Templates */}
                <div className="p-4 border-t bg-background space-y-3">
                  {/* Quick Reply Templates */}
                  <div className="flex items-center gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="h-8 gap-1">
                          <Zap className="w-3 h-3" />
                          Quick replies
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80 p-0" align="start">
                        <div className="p-3 border-b">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-sm">Quick reply templates</h4>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-7 text-xs"
                              onClick={() => setShowTemplateManager(true)}
                            >
                              <Edit2 className="w-3 h-3 mr-1" />
                              Manage
                            </Button>
                          </div>
                        </div>
                        <ScrollArea className="h-[250px]">
                          {isLoadingTemplates ? (
                            <div className="flex items-center justify-center py-8">
                              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                            </div>
                          ) : templates.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground text-sm">
                              No templates
                            </div>
                          ) : (
                            <div className="divide-y">
                              {/* Group by category */}
                              {Object.entries(
                                templates.reduce((acc, t) => {
                                  const cat = t.category || 'Uncategorized';
                                  if (!acc[cat]) acc[cat] = [];
                                  acc[cat].push(t);
                                  return acc;
                                }, {} as Record<string, QuickReplyTemplate[]>)
                              ).map(([category, categoryTemplates]) => (
                                <div key={category}>
                                  <div className="px-3 py-1.5 bg-muted/50 text-xs font-medium text-muted-foreground">
                                    {category}
                                  </div>
                                  {categoryTemplates.map((template) => (
                                    <Button
                                      key={template.id}
                                      variant="ghost"
                                      onClick={() => useTemplate(template.content)}
                                      className="block h-auto w-full min-w-0 p-3 text-left hover:bg-muted/50 transition-colors break-words"
                                    >
                                      <div className="font-medium text-sm">{template.title}</div>
                                      <div className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                                        {template.content}
                                      </div>
                                    </Button>
                                  ))}
                                </div>
                              ))}
                            </div>
                          )}
                        </ScrollArea>
                      </PopoverContent>
                    </Popover>
                    
                    {/* Quick template chips */}
                    <div className="flex-1 overflow-x-auto">
                      <div className="flex gap-1">
                        {templates.slice(0, 4).map((template) => (
                          <Button
                            key={template.id}
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs whitespace-nowrap shrink-0"
                            onClick={() => useTemplate(template.content)}
                          >
                            {template.title}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your reply... (Enter to send)"
                      disabled={isSending}
                      className="flex-1 min-h-[44px] max-h-32 resize-none"
                      rows={1}
                    />
                    <Button
                      onClick={sendReply}
                      disabled={!replyText.trim() || isSending}
                      className="shrink-0"
                    >
                      {isSending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
                
                {/* Template Manager Dialog */}
                <Dialog open={showTemplateManager} onOpenChange={setShowTemplateManager}>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
                    <DialogHeader>
                      <DialogTitle>Manage quick reply templates</DialogTitle>
                    </DialogHeader>
                    
                    <div className="space-y-4 overflow-hidden flex flex-col flex-1">
                      {/* Add new template form */}
                      <div className="p-4 border rounded-lg bg-muted/30 space-y-3">
                        <h4 className="font-medium text-sm flex items-center gap-2">
                          <Plus className="w-4 h-4" />
                          Add new template
                        </h4>
                        <div className="grid grid-cols-2 gap-3">
                          <Input
                            placeholder="Template title"
                            value={newTemplate.title}
                            onChange={(e) => setNewTemplate(prev => ({ ...prev, title: e.target.value }))}
                          />
                          <Input
                            placeholder="Category (optional)"
                            value={newTemplate.category}
                            onChange={(e) => setNewTemplate(prev => ({ ...prev, category: e.target.value }))}
                          />
                        </div>
                        <Textarea
                          placeholder="Template content"
                          value={newTemplate.content}
                          onChange={(e) => setNewTemplate(prev => ({ ...prev, content: e.target.value }))}
                          rows={2}
                        />
                        <Button size="sm" onClick={addTemplate}>
                          <Plus className="w-4 h-4 mr-1" />
                          Add template
                        </Button>
                      </div>
                      
                      {/* Template list */}
                      <ScrollArea className="flex-1 border rounded-lg">
                        <div className="divide-y">
                          {templates.map((template) => (
                            <div key={template.id} className="p-3">
                              {editingTemplate?.id === template.id ? (
                                <div className="space-y-2">
                                  <div className="grid grid-cols-2 gap-2">
                                    <Input
                                      value={editingTemplate.title}
                                      onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, title: e.target.value } : null)}
                                      placeholder="Title"
                                    />
                                    <Input
                                      value={editingTemplate.category || ''}
                                      onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, category: e.target.value } : null)}
                                      placeholder="Category"
                                    />
                                  </div>
                                  <Textarea
                                    value={editingTemplate.content}
                                    onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, content: e.target.value } : null)}
                                    rows={2}
                                  />
                                  <div className="flex gap-2">
                                    <Button size="sm" onClick={() => updateTemplate(editingTemplate)}>
                                      <Save className="w-3 h-3 mr-1" />
                                      Save
                                    </Button>
                                    <Button size="sm" variant="ghost" onClick={() => setEditingTemplate(null)}>
                                      <X className="w-3 h-3 mr-1" />
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium text-sm">{template.title}</span>
                                      {template.category && (
                                        <Badge variant="outline" className="text-xs">
                                          {template.category}
                                        </Badge>
                                      )}
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                      {template.content}
                                    </p>
                                  </div>
                                  <div className="flex gap-1">
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-8 w-8"
                                      onClick={() => setEditingTemplate(template)}
                                    >
                                      <Edit2 className="w-3 h-3" />
                                    </Button>
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-8 w-8 text-destructive hover:text-destructive"
                                      onClick={() => deleteTemplate(template.id)}
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                          {templates.length === 0 && (
                            <div className="text-center py-8 text-muted-foreground">
                              No templates. Add a new one
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                    </div>
                  </DialogContent>
                </Dialog>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg font-medium">Select a session</p>
                  <p className="text-sm">Select a session on the left to view messages</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCustomerService;