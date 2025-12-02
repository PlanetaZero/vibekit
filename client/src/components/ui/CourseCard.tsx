import React from 'react';
import { cn } from '@/lib/utils';
import { FavoriteButton } from './FavoriteButton';
import { Tag } from './Tag';
import { Clock, BookOpen, PlayCircle } from 'lucide-react';
import { Button } from './button';

interface CourseCardProps {
  course: {
    id: string;
    title: string;
    description: string;
    level: string;
    price: number;
    language: string;
    lessons: number;
  };
}

export function CourseCard({ course }: CourseCardProps) {
  return (
    <div className="group relative glass-card rounded-xl overflow-hidden flex flex-col">
      <div className="absolute top-4 right-4 z-10">
        <FavoriteButton item={course} className="bg-black/20 backdrop-blur-md text-white" />
      </div>
      
      {/* Cover Image Placeholder with Gradient */}
      <div className="h-40 w-full bg-gradient-to-br from-slate-800 to-slate-900 group-hover:from-cyan-900/40 group-hover:to-indigo-900/40 transition-colors relative p-6 flex flex-col justify-end">
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <Tag variant="accent" className="self-start mb-2">{course.level}</Tag>
        <h3 className="text-xl font-bold text-white z-10">{course.title}</h3>
      </div>

      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
          <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" /> {course.language}</span>
          <span className="flex items-center gap-1"><PlayCircle className="w-3 h-3" /> {course.lessons} Lessons</span>
        </div>

        <p className="text-sm text-muted-foreground mb-6 flex-grow line-clamp-3">
          {course.description}
        </p>

        <div className="flex items-center justify-between pt-4 border-t border-white/5">
          <span className="text-lg font-bold text-primary">${course.price}</span>
          <Button size="sm" variant="outline" className="hover:bg-primary hover:text-primary-foreground border-primary/30">
            Enroll Now
          </Button>
        </div>
      </div>
    </div>
  );
}
