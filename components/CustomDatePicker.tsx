import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface CustomDatePickerProps {
  value: string;
  onChange: (date: string) => void;
  onClose: () => void;
  isOpen: boolean;
}

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export const CustomDatePicker: React.FC<CustomDatePickerProps> = ({ value, onChange, onClose, isOpen }) => {
  const [view, setView] = useState<'calendar' | 'years'>('calendar');
  const [displayDate, setDisplayDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Initialize from value prop
  useEffect(() => {
    if (value) {
      // Fix timezone offset issue by appending time
      const date = new Date(value + 'T12:00:00');
      if (!isNaN(date.getTime())) {
        setSelectedDate(date);
        setDisplayDate(date);
      }
    } else {
      const now = new Date();
      // Default to roughly 18 years ago for convenience in birth date
      now.setFullYear(now.getFullYear() - 18);
      setDisplayDate(now);
    }
  }, [value, isOpen]);

  if (!isOpen) return null;

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const handleDateClick = (day: number) => {
    const newDate = new Date(displayDate.getFullYear(), displayDate.getMonth(), day);
    setSelectedDate(newDate);
  };

  const handleConfirm = () => {
    if (selectedDate) {
      // Format YYYY-MM-DD
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      onChange(`${year}-${month}-${day}`);
    }
    onClose();
  };

  const changeMonth = (offset: number) => {
    const newDate = new Date(displayDate.getFullYear(), displayDate.getMonth() + offset, 1);
    setDisplayDate(newDate);
  };

  const generateYearRange = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear; i >= 1900; i--) {
      years.push(i);
    }
    return years;
  };

  // Render Calendar Grid
  const renderCalendar = () => {
    const year = displayDate.getFullYear();
    const month = displayDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    
    const blanks = Array(firstDay).fill(null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    
    const slots = [...blanks, ...days];

    return (
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-4 px-2">
            <button onClick={() => changeMonth(-1)} className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-secondary hover:text-primary transition-colors">
                <ChevronLeft size={20} />
            </button>
            <span className="text-sm font-bold text-primary uppercase tracking-wider">
                {MONTHS[month]} {year}
            </span>
            <button onClick={() => changeMonth(1)} className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-secondary hover:text-primary transition-colors">
                <ChevronRight size={20} />
            </button>
        </div>

        <div className="grid grid-cols-7 mb-2">
            {WEEKDAYS.map(day => (
                <div key={day} className="text-center text-[10px] font-bold text-secondary/50 py-1">
                    {day}
                </div>
            ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
            {slots.map((day, index) => {
                if (day === null) return <div key={`blank-${index}`} />;
                
                const isSelected = selectedDate && 
                    selectedDate.getDate() === day && 
                    selectedDate.getMonth() === month && 
                    selectedDate.getFullYear() === year;

                const isToday = 
                    new Date().getDate() === day && 
                    new Date().getMonth() === month && 
                    new Date().getFullYear() === year;

                return (
                    <button
                        key={day}
                        onClick={() => handleDateClick(day as number)}
                        className={`
                            h-9 w-9 rounded-full flex items-center justify-center text-sm font-medium transition-all
                            ${isSelected 
                                ? 'bg-primary text-void shadow-lg font-bold scale-110' 
                                : 'text-primary hover:bg-black/5 dark:hover:bg-white/10'
                            }
                            ${!isSelected && isToday ? 'border border-primary text-primary' : ''}
                        `}
                    >
                        {day}
                    </button>
                );
            })}
        </div>
      </div>
    );
  };

  // Render Year Selector
  const renderYears = () => (
    <div className="h-[280px] overflow-y-auto no-scrollbar grid grid-cols-3 gap-2 p-2 animate-fade-in">
        {generateYearRange().map(year => (
            <button
                key={year}
                onClick={() => {
                    const newDate = new Date(displayDate);
                    newDate.setFullYear(year);
                    setDisplayDate(newDate);
                    setView('calendar');
                }}
                className={`
                    py-2 px-3 rounded-lg text-sm font-bold transition-all
                    ${displayDate.getFullYear() === year 
                        ? 'bg-primary text-void shadow-md' 
                        : 'text-secondary hover:bg-black/5 dark:hover:bg-white/10 hover:text-primary'
                    }
                `}
            >
                {year}
            </button>
        ))}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-card border border-border w-full max-w-[340px] rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header Display */}
        <div className="bg-void p-6 flex flex-col border-b border-border">
            <span 
                onClick={() => setView('years')}
                className={`text-sm font-bold uppercase tracking-widest cursor-pointer transition-colors ${view === 'years' ? 'text-primary' : 'text-secondary hover:text-primary'}`}
            >
                {displayDate.getFullYear()}
            </span>
            <span 
                onClick={() => setView('calendar')}
                className={`text-3xl font-black mt-1 capitalize cursor-pointer transition-colors ${view === 'calendar' ? 'text-primary' : 'text-secondary hover:text-primary'}`}
            >
                {selectedDate 
                    ? selectedDate.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', '')
                    : 'Selecione a data'}
            </span>
        </div>

        {/* Content Body */}
        <div className="p-4 bg-card">
            {view === 'calendar' ? renderCalendar() : renderYears()}
        </div>

        {/* Action Footer */}
        <div className="p-4 pt-0 flex justify-end gap-2 bg-card">
            <button 
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-secondary hover:text-primary transition-colors"
            >
                Cancelar
            </button>
            <button 
                onClick={handleConfirm}
                className="px-6 py-2 bg-primary text-void rounded-lg text-xs font-bold uppercase tracking-wider shadow-lg hover:opacity-90 transition-all"
            >
                Definir
            </button>
        </div>

      </div>
    </div>
  );
};
