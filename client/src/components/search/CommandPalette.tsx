import React, { useState, useEffect } from 'react';
import { Command } from 'cmdk';
import { Search, FileText, Wrench, LayoutTemplate, GraduationCap, Code, Star } from 'lucide-react';
import { useLocation } from 'wouter';
import { guides, tools, templates, courses, snippets, navigation } from '@/lib/data';
import { Dialog, DialogContent } from '@/components/ui/dialog';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const [location, setLocation] = useLocation();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [open, onOpenChange]);

  const runCommand = (command: () => void) => {
    onOpenChange(false);
    command();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 overflow-hidden max-w-2xl bg-popover border-border shadow-2xl">
        <Command className="bg-transparent [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          <div className="flex items-center border-b px-3" cmdk-input-wrapper="">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Command.Input
              className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Type a command or search..."
            />
          </div>
          <Command.List className="max-h-[300px] overflow-y-auto overflow-x-hidden py-2">
            <Command.Empty className="py-6 text-center text-sm text-muted-foreground">No results found.</Command.Empty>
            
            <Command.Group heading="Pages">
              {navigation.map((nav) => (
                <Command.Item
                  key={nav.href}
                  onSelect={() => runCommand(() => setLocation(nav.href))}
                  className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors"
                >
                  <nav.icon className="mr-2 h-4 w-4" />
                  <span>{nav.name}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Guides">
              {guides.map((guide) => (
                <Command.Item
                  key={guide.id}
                  onSelect={() => runCommand(() => setLocation('/guides'))}
                  className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors"
                >
                  <FileText className="mr-2 h-4 w-4 text-blue-400" />
                  <span>{guide.title}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Tools">
              {tools.map((tool) => (
                <Command.Item
                  key={tool.id}
                  onSelect={() => runCommand(() => setLocation('/tools'))}
                  className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors"
                >
                  <Wrench className="mr-2 h-4 w-4 text-orange-400" />
                  <span>{tool.title}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Templates">
              {templates.map((tpl) => (
                <Command.Item
                  key={tpl.id}
                  onSelect={() => runCommand(() => setLocation('/marketplace'))}
                  className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors"
                >
                  <LayoutTemplate className="mr-2 h-4 w-4 text-green-400" />
                  <span>{tpl.title}</span>
                </Command.Item>
              ))}
            </Command.Group>

             <Command.Group heading="Courses">
              {courses.map((course) => (
                <Command.Item
                  key={course.id}
                  onSelect={() => runCommand(() => setLocation('/courses'))}
                  className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors"
                >
                  <GraduationCap className="mr-2 h-4 w-4 text-purple-400" />
                  <span>{course.title}</span>
                </Command.Item>
              ))}
            </Command.Group>

          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
