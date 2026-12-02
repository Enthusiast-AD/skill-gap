import React from 'react';
import { Handle, Position } from 'reactflow';
import { CheckCircle2, Circle, Clock, Video, Code, BookOpen, HelpCircle, Layers } from 'lucide-react';
import { cn } from './ui/utils';

export interface RoadmapNodeData {
  id?: number | string;
  order?: number;
  title?: string;
  skill?: string;
  duration_hours?: number;
  difficulty?: 'beginner' | 'intermediate' | 'advanced' | string;
  type?: string;
  status?: string;
  isCompleted?: boolean;
  isSelected?: boolean;
  onToggleComplete?: (order: number, e: React.MouseEvent) => void;
}

export interface RoadmapNodeProps {
  data: RoadmapNodeData;
  selected?: boolean;
}

export default function RoadmapNode({ data, selected }: RoadmapNodeProps) {
  const difficulty = data.difficulty?.toLowerCase() || 'beginner';
  const isCompleted = data.isCompleted || data.status === 'completed';

  const getTypeIcon = (type?: string) => {
    const t = type?.toLowerCase() || '';
    if (t.includes('video')) return <Video className="w-3.5 h-3.5" />;
    if (t.includes('hands-on') || t.includes('project') || t.includes('code')) return <Code className="w-3.5 h-3.5" />;
    if (t.includes('reading') || t.includes('doc')) return <BookOpen className="w-3.5 h-3.5" />;
    if (t.includes('quiz') || t.includes('test')) return <HelpCircle className="w-3.5 h-3.5" />;
    return <Layers className="w-3.5 h-3.5" />;
  };

  const getDifficultyTheme = (diff: string) => {
    switch (diff) {
      case 'beginner':
        return {
          badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          dot: 'bg-emerald-600',
        };
      case 'intermediate':
        return {
          badge: 'bg-orange-50 text-[#ea580c] border-orange-200',
          dot: 'bg-[#ea580c]',
        };
      case 'advanced':
        return {
          badge: 'bg-[#09090b] text-white border-[#09090b]',
          dot: 'bg-[#f97316]',
        };
      default:
        return {
          badge: 'bg-[#faf8f6] text-[#57534e] border-[#e7e2dc]',
          dot: 'bg-[#57534e]',
        };
    }
  };

  const theme = getDifficultyTheme(difficulty);

  return (
    <div
      className={cn(
        "group relative min-w-[240px] max-w-[280px] rounded-2xl p-4 text-left transition-colors",
        "bg-white border shadow-sm",
        isCompleted
          ? "border-emerald-300 bg-emerald-50/40"
          : selected
            ? "border-[#ea580c] ring-2 ring-[#ea580c]/20 shadow-md"
            : "border-[#e7e2dc] hover:border-[#09090b]/40 hover:shadow-md"
      )}
    >
      {/* ReactFlow Target Connection Handle */}
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2.5 !h-2.5 !-top-1.5 !bg-[#ea580c] !border-2 !border-white rounded-full"
      />

      {/* Header Row: Order & Difficulty */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-md text-xs font-bold bg-[#faf8f6] border border-[#e7e2dc] text-[#09090b]">
            {data.order || 1}
          </span>
          <span className={cn(
            "text-[10px] font-medium capitalize px-2 py-0.5 rounded-md border flex items-center gap-1",
            theme.badge
          )}>
            <span className={cn("w-1.5 h-1.5 rounded-full", theme.dot)} />
            {difficulty}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => data.onToggleComplete?.(data.order || 1, e)}
          className="p-1 rounded-full text-[#57534e] hover:text-[#09090b]"
          title={isCompleted ? "Mark incomplete" : "Mark completed"}
        >
          {isCompleted ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          ) : (
            <Circle className="w-5 h-5 text-[#a8a29e] hover:text-[#ea580c]" />
          )}
        </button>
      </div>

      {/* Title */}
      <h4 className={cn(
        "font-heading text-sm font-semibold tracking-tight text-[#09090b] line-clamp-2 leading-snug mb-2",
        isCompleted && "line-through text-[#57534e]"
      )}>
        {data.title || "Module Step"}
      </h4>

      {/* Skill addressed */}
      {data.skill && (
        <div className="text-[11px] text-[#57534e] truncate mb-3">
          Skill: <span className="text-[#09090b] font-medium">{data.skill}</span>
        </div>
      )}

      {/* Footer Info: Duration & Type */}
      <div className="flex items-center justify-between text-[11px] text-[#57534e] pt-2 border-t border-[#e7e2dc]">
        <span className="flex items-center gap-1 font-medium">
          <Clock className="w-3 h-3" />
          {data.duration_hours || 2}h
        </span>
        <span className="flex items-center gap-1 capitalize font-medium">
          {getTypeIcon(data.type)}
          {data.type || "Lesson"}
        </span>
      </div>

      {/* ReactFlow Source Connection Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-2.5 !h-2.5 !-bottom-1.5 !bg-[#ea580c] !border-2 !border-white rounded-full"
      />
    </div>
  );
}
