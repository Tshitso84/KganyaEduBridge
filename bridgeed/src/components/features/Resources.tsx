import { useState } from 'react';
import { BookOpen, Search, Download, Star, User, Plus } from 'lucide-react';
import { Button } from '../primitives/Button';
import { Card, CardHeader, CardContent } from '../primitives';
import { Badge } from '../primitives';
import { useResources, useSubjects } from '../../hooks/useApi';

const grades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const resourceTypes = [
  { value: 'lesson_plan', label: 'Lesson Plan' },
  { value: 'worksheet', label: 'Worksheet' },
  { value: 'past_paper', label: 'Past Paper' },
  { value: 'lab_guide', label: 'Lab Guide' },
  { value: 'other', label: 'Other' }
];

export function Resources() {
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<number | ''>('');
  const [selectedType, setSelectedType] = useState('');
  
  const { data: resources, isLoading } = useResources({
    subject: selectedSubject || undefined,
    grade: selectedGrade || undefined,
    type: selectedType || undefined
  });
  
  const { data: subjects } = useSubjects();

  const filteredResources = resources?.filter(r => 
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">Resource Library</h1>
          <p className="text-on-surface-variant">Browse and download shared educational resources</p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Share Resource
        </Button>
      </div>

      {/* Filters */}
      <Card padding="md" elevated>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-outline" />
            <input
              type="text"
              placeholder="Search resources..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-surface-container-high rounded-lg focus-ghost transition-all"
            />
          </div>
          
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-4 py-3 bg-surface-container-high rounded-lg focus-ghost transition-all"
          >
            <option value="">All Subjects</option>
            {subjects?.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value ? parseInt(e.target.value) : '')}
            className="px-4 py-3 bg-surface-container-high rounded-lg focus-ghost transition-all"
          >
            <option value="">All Grades</option>
            {grades.map((g) => (
              <option key={g} value={g}>Grade {g}</option>
            ))}
          </select>
          
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-3 bg-surface-container-high rounded-lg focus-ghost transition-all"
          >
            <option value="">All Types</option>
            {resourceTypes.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Loading State */}
      {isLoading ? (
        <div className="text-center py-16">
          <div className="w-8 h-8 border-4 border-secondary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-on-surface-variant">Loading resources...</p>
        </div>
      ) : filteredResources?.length === 0 ? (
        <Card padding="lg" className="text-center">
          <BookOpen className="w-12 h-12 text-outline mx-auto mb-4" />
          <h3 className="text-xl font-serif font-semibold text-primary">No resources found</h3>
          <p className="text-on-surface-variant mt-2">Try adjusting your filters or search terms</p>
        </Card>
      ) : (
        /* Resource Grid - No divider lines, using vertical whitespace */
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources?.map((resource) => (
            <Card key={resource.id} padding="lg" elevated onClick={() => {}}>
              <div className="flex items-start justify-between mb-3">
                <Badge variant={resource.type === 'past_paper' ? 'secondary' : 'default'}>
                  {resourceTypes.find(t => t.value === resource.type)?.label || resource.type}
                </Badge>
                {resource.rating > 0 && (
                  <div className="flex items-center gap-1 text-sm text-on-surface-variant">
                    <Star className="w-4 h-4 text-secondary fill-secondary" />
                    {resource.rating.toFixed(1)}
                  </div>
                )}
              </div>
              
              <h3 className="font-serif font-semibold text-primary mb-2">{resource.title}</h3>
              <p className="text-sm text-on-surface-variant line-clamp-2 mb-4">
                {resource.description || 'No description available'}
              </p>
              
              <div className="flex items-center gap-2 mb-4">
                <span className="px-3 py-1 bg-surface-container text-on-surface-variant text-xs rounded-full">Grade {resource.grade}</span>
                <span className="px-3 py-1 bg-surface-container text-on-surface-variant text-xs rounded-full">{resource.subject}</span>
              </div>
              
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-outline-variant">
                <div className="flex items-center gap-2 text-sm text-on-surface-variant">
                  <User className="w-4 h-4" />
                  {resource.school?.name || 'Unknown School'}
                </div>
                <Button variant="ghost" size="sm">
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}