import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";

import { Checkbox } from "~/client/components/ui/checkbox";
import { TagForm } from "~/client/features/tags/headless/TagForm";
import { TagList } from "~/client/features/tags/headless/TagList";
import { useTags } from "~/client/features/tags/hooks/useTags";
import { cn } from "~/client/lib/utils";
import { timeAgo } from "~/client/utils/formatDate";
import { TodoForm } from "../headless/TodoForm";
import { TodoItem } from "../headless/TodoItem";
import { TodoList } from "../headless/TodoList";
import type { Todo } from "../types";
import { useTodoTagMutations } from "../hooks/useTodoTagMutations";

const todayStamp = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
};

export function TodoPage() {
  return (
    <main className="min-h-screen px-6 pb-32 pt-10 md:px-12 md:pt-16">
      <div className="mx-auto max-w-3xl">
        <TodoList>
          {({ todos, total, remaining, isEmpty }) => (
            <>
              <Masthead total={total} remaining={remaining} />
              <TasksSection todos={todos} isEmpty={isEmpty} />
              <TagsSection />
              <Footer />
            </>
          )}
        </TodoList>
      </div>
    </main>
  );
}

function Masthead({ total, remaining }: { total: number; remaining: number }) {
  const date = useMemo(todayStamp, []);
  const done = total - remaining;
  return (
    <header className="soft-in">
      <div className="flex items-center justify-between text-[11px]">
        <span className="eyebrow">Ledger · {date}</span>
        <span className="eyebrow flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent blink" />
          Live
        </span>
      </div>

      <div className="mt-10 flex items-end gap-6">
        <div className="font-display tabular leading-[0.85] text-[112px] md:text-[168px] font-medium">
          {String(remaining).padStart(2, "0")}
        </div>
        <div className="pb-3 md:pb-5">
          <div className="font-display text-2xl md:text-3xl leading-none tracking-tight">
            남은 할 일
          </div>
          <div className="mt-2 font-mono text-xs text-muted-foreground">
            {done} completed · {total} total
          </div>
        </div>
      </div>

      <div className="mt-10 h-px w-full bg-foreground/10" />
    </header>
  );
}

function TasksSection({ todos, isEmpty }: { todos: Todo[]; isEmpty: boolean }) {
  return (
    <section className="mt-12">
      <div className="mb-6 flex items-baseline justify-between">
        <h2 className="eyebrow">Tasks</h2>
        <span className="font-mono text-[11px] text-muted-foreground tabular">
          {String(todos.length).padStart(2, "0")} items
        </span>
      </div>

      <TodoForm>
        {({ title, setTitle, submit, canSubmit, isSubmitting }) => (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className="group relative flex items-center gap-3 border-b border-foreground/15 pb-4 pt-1 transition focus-within:border-foreground"
          >
            <span
              className={cn(
                "font-mono text-xs tabular",
                canSubmit ? "text-accent" : "text-muted-foreground",
              )}
              aria-hidden
            >
              ▸
            </span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="새 할 일을 적어주세요"
              autoComplete="off"
              disabled={isSubmitting}
              className={cn(
                "flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70 md:text-lg",
                "font-display tracking-tight",
                isSubmitting && "opacity-60",
              )}
            />
            <button
              type="submit"
              disabled={!canSubmit}
              className={cn(
                "font-mono text-[11px] uppercase tracking-[0.14em] transition",
                "disabled:opacity-30",
                canSubmit
                  ? "text-foreground hover:text-accent"
                  : "text-muted-foreground",
              )}
            >
              Enter ↵
            </button>
          </form>
        )}
      </TodoForm>

      <div className="mt-1">
        {isEmpty ? (
          <EmptyState />
        ) : (
          <ul>
            {todos.map((t) => (
              <TodoItem key={t.id} todo={t}>
                {({ todo, toggle, remove, isBusy }) => (
                  <TodoRow
                    todo={todo}
                    toggle={toggle}
                    remove={remove}
                    isBusy={isBusy}
                  />
                )}
              </TodoItem>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 py-20">
      <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        inbox zero
      </div>
      <div className="font-display text-lg text-muted-foreground">
        오늘은 여기까지.
      </div>
    </div>
  );
}

function TodoRow({
  todo,
  toggle,
  remove,
  isBusy,
}: {
  todo: Todo;
  toggle: () => void;
  remove: () => void;
  isBusy: boolean;
}) {
  const { tags, byId } = useTags();
  const { attach, detach } = useTodoTagMutations();

  const attached = todo.tagIds
    .map((id) => byId.get(id))
    .filter((v): v is NonNullable<typeof v> => v !== undefined);
  const available = tags.filter((t) => !todo.tagIds.includes(t.id));

  return (
    <li
      className={cn(
        "group relative grid grid-cols-[auto_1fr_auto] items-start gap-4 border-b border-foreground/10 py-4 transition",
        isBusy && "opacity-50",
      )}
    >
      <Checkbox
        checked={todo.completed}
        onCheckedChange={toggle}
        aria-label={todo.completed ? "완료 해제" : "완료 처리"}
        className={cn(
          "mt-1 h-[18px] w-[18px] rounded-[4px] border-[1.5px] shadow-none",
          "border-foreground/40 hover:border-foreground transition",
          "data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background",
        )}
      />

      <div className="min-w-0 space-y-2">
        <div className="flex items-baseline gap-3">
          <span
            className={cn(
              "relative font-display text-[17px] leading-snug tracking-tight md:text-[18px]",
              todo.completed &&
                "text-muted-foreground line-through decoration-foreground/40 decoration-[1px]",
            )}
          >
            {todo.title}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-mono tabular text-muted-foreground">
            {timeAgo(todo.createdAt)}
          </span>

          {attached.length > 0 && (
            <span className="h-3 w-px bg-foreground/15" aria-hidden />
          )}

          {attached.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => detach(todo.id, t.id)}
              title="클릭하여 태그 제거"
              className="group/chip inline-flex items-center gap-1.5 rounded-full border border-foreground/15 bg-background px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-foreground/80 transition hover:border-foreground hover:text-foreground"
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: t.color }}
              />
              {t.name}
              <X className="h-2.5 w-2.5 opacity-0 transition group-hover/chip:opacity-100" />
            </button>
          ))}

          {available.length > 0 && (
            <TagAttachPopover
              available={available}
              onPick={(tagId) => attach(todo.id, tagId)}
            />
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={remove}
        aria-label="삭제"
        className="self-start rounded-md p-1.5 text-muted-foreground opacity-0 transition hover:bg-foreground/5 hover:text-accent group-hover:opacity-100 focus-visible:opacity-100"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  );
}

function TagAttachPopover({
  available,
  onPick,
}: {
  available: { id: string; name: string; color: string }[];
  onPick: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("mousedown", handle);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("mousedown", handle);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-dashed px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] transition",
          open
            ? "border-foreground text-foreground"
            : "border-foreground/25 text-muted-foreground hover:border-foreground/50 hover:text-foreground",
        )}
      >
        <Plus className="h-2.5 w-2.5" />
        tag
      </button>

      {open && (
        <div className="absolute left-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-md border border-foreground/15 bg-popover shadow-[0_12px_32px_-12px_rgba(0,0,0,0.15)] soft-in">
          <ul className="max-h-56 overflow-auto py-1">
            {available.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(t.id);
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm transition hover:bg-foreground/5"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: t.color }}
                  />
                  <span className="truncate">{t.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function TagsSection() {
  return (
    <section className="mt-20">
      <div className="mb-6 flex items-baseline justify-between">
        <h2 className="eyebrow">Tags</h2>
        <span className="font-mono text-[11px] text-muted-foreground">
          paint your tasks
        </span>
      </div>

      <TagForm>
        {({ name, setName, color, setColor, submit, canSubmit, presetColors }) => (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className="flex flex-wrap items-center gap-4 border-b border-foreground/15 pb-4 pt-1 transition focus-within:border-foreground"
          >
            <div
              className="h-3 w-3 shrink-0 rounded-full ring-1 ring-foreground/20 ring-offset-2 ring-offset-background"
              style={{ background: color }}
              aria-hidden
            />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="새 태그 이름"
              className="flex-1 min-w-[160px] bg-transparent font-display text-base tracking-tight outline-none placeholder:text-muted-foreground/70 md:text-lg"
            />

            <div className="flex items-center gap-1.5">
              {presetColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`색상 ${c}`}
                  className={cn(
                    "h-4 w-4 rounded-full transition",
                    color === c
                      ? "ring-1 ring-foreground ring-offset-2 ring-offset-background"
                      : "opacity-70 hover:opacity-100",
                  )}
                  style={{ background: c }}
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={!canSubmit}
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-foreground transition hover:text-accent disabled:opacity-30 disabled:hover:text-foreground"
            >
              Add ↵
            </button>
          </form>
        )}
      </TagForm>

      <TagList>
        {({ tags, remove, isPending }) => (
          <div className={cn("mt-6 flex flex-wrap gap-2", isPending && "opacity-60")}>
            {tags.length === 0 ? (
              <span className="font-mono text-[11px] text-muted-foreground">
                no tags yet
              </span>
            ) : (
              tags.map((t) => (
                <span
                  key={t.id}
                  className="group inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-background px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] transition hover:border-foreground"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: t.color }}
                  />
                  {t.name}
                  <button
                    type="button"
                    onClick={() => remove(t.id)}
                    aria-label={`${t.name} 삭제`}
                    className="ml-0.5 text-muted-foreground transition hover:text-accent"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))
            )}
          </div>
        )}
      </TagList>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mt-24 flex items-center justify-between border-t border-foreground/10 pt-6">
      <span className="eyebrow">Sample · rr7</span>
      <span className="font-mono text-[11px] text-muted-foreground tabular">
        v0.1
      </span>
    </footer>
  );
}
