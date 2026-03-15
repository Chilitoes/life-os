"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import UniversalInput from "@/components/UniversalInput";
import {
  useTasks,
  useEvents,
  useExpenses,
  useHabits,
  useNotes,
  useGoals,
  useDispatchParsed,
  today,
} from "@/lib/store";
import type { ParsedInput, CalendarEvent } from "@/lib/types";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  MapPin,
  Clock,
  Trash2,
} from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from "date-fns";
import { clsx } from "clsx";

export default function CalendarPage() {
  const { addTask } = useTasks();
  const { events, addEvent, deleteEvent } = useEvents();
  const { addExpense } = useExpenses();
  const { addHabit } = useHabits();
  const { addNote } = useNotes();
  const { addGoal } = useGoals();

  const dispatch = useDispatchParsed({ addTask, addEvent, addExpense, addHabit, addNote, addGoal });

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState("");
  const [newLocation, setNewLocation] = useState("");

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart);
  const calEnd = endOfWeek(monthEnd);
  const calDays = eachDayOfInterval({ start: calStart, end: calEnd });

  const todayDate = new Date();
  const todayStr = today();

  const getEventsForDay = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return events.filter((e) => e.date === dateStr);
  };

  const selectedEvents = selectedDate ? getEventsForDay(selectedDate) : [];
  const upcomingEvents = [...events]
    .filter((e) => e.date >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 10);

  const handleAddEvent = () => {
    if (!newTitle.trim() || !selectedDate) return;
    addEvent({
      title: newTitle.trim(),
      date: format(selectedDate, "yyyy-MM-dd"),
      time: newTime || undefined,
      location: newLocation || undefined,
      category: "personal",
    });
    setNewTitle("");
    setNewTime("");
    setNewLocation("");
    setShowForm(false);
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="border-b border-bg-border px-8 py-6">
          <div className="max-w-5xl mx-auto">
            <h1 className="text-xl font-semibold text-text-primary mb-1">Calendar</h1>
            <p className="text-text-muted text-sm mb-5">{events.length} events tracked</p>
            <UniversalInput onParsed={(p: ParsedInput) => dispatch(p)} />
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-8 py-6">
          <div className="grid md:grid-cols-3 gap-6">
            {/* Calendar */}
            <div className="md:col-span-2 card">
              {/* Month Nav */}
              <div className="flex items-center justify-between mb-5">
                <button
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                  className="p-1.5 hover:bg-bg-hover rounded-lg text-text-secondary transition-colors"
                >
                  <ChevronLeft size={18} />
                </button>
                <h2 className="font-semibold text-text-primary">
                  {format(currentMonth, "MMMM yyyy")}
                </h2>
                <button
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  className="p-1.5 hover:bg-bg-hover rounded-lg text-text-secondary transition-colors"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-7 mb-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <div key={d} className="text-center text-xs text-text-muted py-1 font-medium">
                    {d}
                  </div>
                ))}
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-1">
                {calDays.map((day) => {
                  const dayEvents = getEventsForDay(day);
                  const isToday = isSameDay(day, todayDate);
                  const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
                  const inMonth = isSameMonth(day, currentMonth);

                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => setSelectedDate(day)}
                      className={clsx(
                        "relative aspect-square rounded-xl flex flex-col items-center justify-start pt-1.5 text-sm transition-all",
                        !inMonth && "opacity-25",
                        isSelected && "bg-accent text-white",
                        !isSelected && isToday && "bg-accent/20 text-accent",
                        !isSelected && !isToday && inMonth && "hover:bg-bg-hover text-text-primary",
                      )}
                    >
                      <span className={clsx("text-xs font-medium", isToday && !isSelected && "font-bold")}>
                        {format(day, "d")}
                      </span>
                      {dayEvents.length > 0 && (
                        <div className="flex gap-0.5 mt-0.5 flex-wrap justify-center">
                          {dayEvents.slice(0, 3).map((_, i) => (
                            <div
                              key={i}
                              className={clsx(
                                "w-1 h-1 rounded-full",
                                isSelected ? "bg-white/70" : "bg-accent"
                              )}
                            />
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Panel */}
            <div className="space-y-4">
              {/* Selected Day Events */}
              <div className="card">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-text-primary text-sm">
                    {selectedDate ? format(selectedDate, "EEEE, MMM d") : "Select a day"}
                  </h3>
                  {selectedDate && (
                    <button
                      onClick={() => setShowForm(true)}
                      className="w-6 h-6 bg-accent hover:bg-accent-hover rounded-md flex items-center justify-center transition-colors"
                    >
                      <Plus size={12} className="text-white" />
                    </button>
                  )}
                </div>

                {showForm && selectedDate && (
                  <div className="mb-3 space-y-2 p-3 bg-bg-hover rounded-xl border border-accent/30">
                    <input
                      autoFocus
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddEvent()}
                      placeholder="Event title"
                      className="input-base text-sm"
                    />
                    <input
                      type="time"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="input-base text-sm"
                    />
                    <input
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      placeholder="Location (optional)"
                      className="input-base text-sm"
                    />
                    <div className="flex gap-2">
                      <button onClick={handleAddEvent} className="btn-primary text-xs py-1.5">Save</button>
                      <button onClick={() => setShowForm(false)} className="btn-ghost text-xs py-1.5">
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                )}

                {selectedDate && selectedEvents.length === 0 && !showForm && (
                  <p className="text-text-muted text-xs py-3 text-center">No events</p>
                )}

                <div className="space-y-2">
                  {selectedEvents.map((event) => (
                    <EventItem key={event.id} event={event} onDelete={deleteEvent} />
                  ))}
                </div>
              </div>

              {/* Upcoming */}
              <div className="card">
                <h3 className="font-medium text-text-primary text-sm mb-3">Upcoming</h3>
                {upcomingEvents.length === 0 ? (
                  <p className="text-text-muted text-xs text-center py-3">No upcoming events</p>
                ) : (
                  <div className="space-y-2">
                    {upcomingEvents.map((event) => (
                      <div key={event.id} className="flex gap-3 items-center">
                        <div className="text-center w-8 flex-shrink-0">
                          <div className="text-[9px] text-text-muted uppercase">
                            {format(new Date(event.date + "T12:00:00"), "MMM")}
                          </div>
                          <div className="text-base font-bold text-accent leading-none">
                            {format(new Date(event.date + "T12:00:00"), "d")}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-text-primary truncate">{event.title}</p>
                          {event.time && (
                            <p className="text-[10px] text-text-muted">{event.time}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function EventItem({
  event,
  onDelete,
}: {
  event: CalendarEvent;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="group p-2.5 rounded-lg bg-bg-hover hover:bg-bg-base transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm text-text-primary truncate">{event.title}</p>
          <div className="flex items-center gap-2 mt-0.5">
            {event.time && (
              <span className="text-xs text-text-muted flex items-center gap-1">
                <Clock size={10} />
                {event.time}
              </span>
            )}
            {event.location && (
              <span className="text-xs text-text-muted flex items-center gap-1 truncate">
                <MapPin size={10} />
                {event.location}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={() => onDelete(event.id)}
          className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-status-danger ml-2 transition-all"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}
