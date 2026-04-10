import { BookOpen, Users, GraduationCap, TrendingUp, Clock, Plus, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../primitives';
import { Badge } from '../primitives';
import { Button } from '../primitives/Button';
import { useAppStore } from '../../stores/appStore';
import { Link } from 'react-router-dom';

export function Dashboard() {
  const { user, school } = useAppStore();
  
  const stats = [
    { label: 'Resources Shared', value: '24', icon: BookOpen, bg: 'bg-secondary-container', text: 'text-on-secondary-container' },
    { label: 'Sessions Completed', value: '12', icon: Users, bg: 'bg-green-100', text: 'text-green-800' },
    { label: 'Community Hours', value: '18.5', icon: Clock, bg: 'bg-tertiary-container', text: 'text-on-tertiary-container' },
    { label: 'Schools Connected', value: '8', icon: GraduationCap, bg: 'bg-amber-100', text: 'text-amber-800' }
  ];

  const recentActivity = [
    { type: 'resource', title: 'Grade 10 Mathematics Worksheet', time: '2 hours ago' },
    { type: 'session', title: 'Physics Tutoring Session', time: 'Yesterday' },
    { type: 'resource', title: 'English Literature Past Papers', time: '2 days ago' }
  ];

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-serif font-bold text-primary">
            Welcome back, {user?.first_name || 'User'}
          </h1>
          <p className="text-on-surface-variant">{school?.name || 'Your School'}</p>
        </div>
        <Badge variant="secondary">{school?.type || 'School'}</Badge>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} padding="md" elevated>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.bg}`}>
                  <Icon className={`w-5 h-5 ${stat.text}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary">{stat.value}</p>
                  <p className="text-sm text-on-surface-variant">{stat.label}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card padding="lg">
          <div className="flex items-center justify-between mb-6">
            <CardHeader>Recent Activity</CardHeader>
            <Button variant="ghost" size="sm">View All <ArrowRight className="w-4 h-4 ml-1" /></Button>
          </div>
          <CardContent>
            <div className="space-y-0">
              {recentActivity.map((item, i) => (
                <div key={i} className="flex items-center justify-between py-4 hover:bg-surface-container-low transition-colors -mx-4 px-4 rounded-lg">
                  <div>
                    <p className="font-medium text-primary">{item.title}</p>
                    <p className="text-sm text-on-surface-variant">{item.time}</p>
                  </div>
                  <Badge variant={item.type === 'session' ? 'success' : 'default'} size="sm">
                    {item.type}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card padding="lg">
          <div className="flex items-center justify-between mb-6">
            <CardHeader>Quick Actions</CardHeader>
          </div>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <Link to="/resources" className="group p-5 text-left rounded-2xl bg-surface-container-low hover:bg-secondary-container transition-all hover-lift">
                <div className="w-10 h-10 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <BookOpen className="w-5 h-5" />
                </div>
                <p className="font-semibold text-primary">Share Resource</p>
                <p className="text-sm text-on-surface-variant">Upload teaching material</p>
              </Link>
              <Link to="/tutoring" className="group p-5 text-left rounded-2xl bg-surface-container-low hover:bg-green-50 transition-all hover-lift">
                <div className="w-10 h-10 rounded-xl bg-green-100 text-green-800 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Users className="w-5 h-5" />
                </div>
                <p className="font-semibold text-primary">Book Session</p>
                <p className="text-sm text-on-surface-variant">Schedule tutoring</p>
              </Link>
              <button className="group p-5 text-left rounded-2xl bg-surface-container-low hover:bg-tertiary-container transition-all hover-lift">
                <div className="w-10 h-10 rounded-xl bg-tertiary-container text-on-tertiary-container flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <p className="font-semibold text-primary">View Reports</p>
                <p className="text-sm text-on-surface-variant">Impact metrics</p>
              </button>
              <button className="group p-5 text-left rounded-2xl bg-surface-container-low hover:bg-amber-50 transition-all hover-lift">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <p className="font-semibold text-primary">My Profile</p>
                <p className="text-sm text-on-surface-variant">Manage account</p>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}