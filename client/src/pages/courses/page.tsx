import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CourseCard } from '@/components/ui/CourseCard';
import { courses } from '@/lib/data';
import { GraduationCap } from 'lucide-react';

export default function Courses() {
  return (
    <MainShell>
      <SectionHeader 
        title="Courses" 
        description="Level up your skills with our premium courses."
        icon={GraduationCap}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </MainShell>
  );
}
