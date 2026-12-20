import { Plus } from 'lucide-react';

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="py-10 px-6 text-center">
      <div className="mx-auto mb-4 w-20 h-20 rounded-2xl overflow-hidden border-2 border-myhoney-soft shadow-xs bg-myhoney-soft">
        <img
          src="/images/character-yellow.jpg"
          alt="Friendly Sweety character"
          className="w-full h-full object-cover object-top"
        />
      </div>
      <p className="text-sm font-extrabold text-mybrand-ink">{title}</p>
      {description && (
        <p className="mt-1 text-xs text-muted max-w-sm mx-auto leading-relaxed font-body">
          {description}
        </p>
      )}
      {onAction && actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 btn-mysugr inline-flex items-center gap-1.5 px-4 py-2 text-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
}
