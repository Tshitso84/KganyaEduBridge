import { useState } from 'react';
import { Users, Calendar, Clock, BookOpen, Video, MessageSquare, Plus, Check, X } from 'lucide-react';
import { Button } from '../primitives/Button';
import { Card, CardHeader, CardContent, CardFooter } from '../primitives';
import { Badge } from '../primitives';
import { Modal } from '../primitives/Modal';
import { Input } from '../primitives/Input';
import { useSessions, useCreateSession } from '../../hooks/useApi';
import { useAppStore } from '../../stores/appStore';

const subjects = [
  'Mathematics', 'Physical Sciences', 'Life Sciences', 'Geography', 
  'History', 'English', 'Afrikaans', 'Economics', 'Accounting'
];

const timeSlots = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'
];

export function Tutoring() {
  const [showBookModal, setShowBookModal] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  
  const { data: sessions, isLoading } = useSessions();
  const createSession = useCreateSession();
  const user = useAppStore((s) => s.user);

  const handleBookSession = async () => {
    if (!selectedSubject || !selectedDate || !selectedTime) return;
    
    const scheduledAt = new Date(`${selectedDate}T${selectedTime}:00`).toISOString();
    
    try {
      await createSession.mutateAsync({
        subject: selectedSubject,
        scheduled_at: scheduledAt,
        duration_minutes: 60,
        status: 'scheduled'
      });
      setShowBookModal(false);
      setSelectedSubject('');
      setSelectedDate('');
      setSelectedTime('');
    } catch (error) {
      console.error('Failed to book session:', error);
    }
  };

  const upcomingSessions = sessions?.filter(s => 
    new Date(s.scheduled_at) > new Date() && s.status !== 'cancelled'
  ) || [];
  
  const pastSessions = sessions?.filter(s => 
    new Date(s.scheduled_at) <= new Date() || s.status === 'completed'
  ) || [];

  const statusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
      scheduled: 'info',
      in_progress: 'warning',
      completed: 'success',
      cancelled: 'error'
    };
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Peer Tutoring</h1>
          <p className="text-slate-600">Connect with learners and earn community service hours</p>
        </div>
        <Button onClick={() => setShowBookModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Book Session
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{upcomingSessions.length}</p>
              <p className="text-sm text-slate-500">Upcoming</p>
            </div>
          </div>
        </Card>
        <Card padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Check className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{pastSessions.length}</p>
              <p className="text-sm text-slate-500">Completed</p>
            </div>
          </div>
        </Card>
        <Card padding="md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">18.5</p>
              <p className="text-sm text-slate-500">Hours Logged</p>
            </div>
          </div>
        </Card>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-2 text-slate-500">Loading sessions...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {upcomingSessions.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Upcoming Sessions</h2>
              <div className="space-y-3">
                {upcomingSessions.map((session) => (
                  <Card key={session.id} padding="md">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <BookOpen className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">{session.subject}</h3>
                          <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {new Date(session.scheduled_at).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {new Date(session.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {statusBadge(session.status)}
                        <Button variant="outline" size="sm">
                          <Video className="w-4 h-4 mr-1" />
                          Join
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {pastSessions.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Past Sessions</h2>
              <div className="space-y-3">
                {pastSessions.slice(0, 5).map((session) => (
                  <Card key={session.id} padding="md" className="opacity-75">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                          <Check className="w-5 h-5 text-slate-500" />
                        </div>
                        <div>
                          <h3 className="font-medium text-slate-900">{session.subject}</h3>
                          <p className="text-sm text-slate-500">
                            {new Date(session.scheduled_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      {statusBadge(session.status)}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {sessions?.length === 0 && (
            <Card padding="lg" className="text-center">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900">No sessions yet</h3>
              <p className="text-slate-600 mb-4">Book your first tutoring session to get started</p>
              <Button onClick={() => setShowBookModal(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Book Session
              </Button>
            </Card>
          )}
        </div>
      )}

      <Modal
        isOpen={showBookModal}
        onClose={() => setShowBookModal(false)}
        title="Book Tutoring Session"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Subject</option>
              {subjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          
          <Input
            type="date"
            label="Date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
            <select
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Time</option>
              {timeSlots.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowBookModal(false)} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleBookSession} 
              isLoading={createSession.isPending}
              disabled={!selectedSubject || !selectedDate || !selectedTime}
              className="flex-1"
            >
              Book Session
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}