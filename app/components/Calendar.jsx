"use client";

export default function Calendar({ checkinDates, currentYear }) {
  const checkinDatesSet = new Set(checkinDates);

  // Get first and last day of the year
  const firstDayOfYear = new Date(currentYear, 0, 1);
  const lastDayOfYear = new Date(currentYear, 11, 31);

  // Get the day of week for Jan 1st (0 = Sunday, 6 = Saturday)
  const firstDayOfWeek = firstDayOfYear.getDay();

  // Calculate which week of the year Jan 1st belongs to
  // We need to find the Sunday that starts the week containing Jan 1st
  const startDate = new Date(firstDayOfYear);
  startDate.setDate(startDate.getDate() - firstDayOfWeek);

  // Calculate how many weeks we need to cover the entire year
  // Find the last Saturday that contains days from the current year
  const lastDayOfWeek = lastDayOfYear.getDay();
  const endDate = new Date(lastDayOfYear);
  endDate.setDate(lastDayOfYear.getDate() + (6 - lastDayOfWeek)); // Go to Saturday of that week
  
  // Calculate total weeks needed
  // Count how many weeks from startDate to endDate (inclusive)
  const numWeeks = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 7)) + 1;

  // Create grid: 7 rows (days of week) × numWeeks columns (weeks)
  const rows = [];
  const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  // For each day of the week (row)
  for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek++) {
    const row = [];
    
    // For each week of the year (column)
    for (let week = 0; week < numWeeks; week++) {
      // Calculate the date for this cell
      const cellDate = new Date(startDate);
      cellDate.setDate(startDate.getDate() + week * 7 + dayOfWeek);
      
      // Check if this date is within the current year
      // Remove days from previous year and next year
      // Compare dates to ensure we only show days within the current year
      const isWithinYear = 
        cellDate >= firstDayOfYear &&
        cellDate <= lastDayOfYear;
      
      if (!isWithinYear) {
        // Cell is absent (outside current year - previous or next year) - don't render
        row.push(null);
      } else {
        // Cell is within year - check if has check-in
        const dateStr = cellDate.toISOString().split("T")[0];
        const hasCheckin = checkinDatesSet.has(dateStr);
        const isToday = dateStr === new Date().toISOString().split("T")[0];
        
        row.push({
          date: cellDate,
          dateStr: dateStr,
          hasCheckin: hasCheckin,
          isToday: isToday,
        });
      }
    }
    
    rows.push({
      dayName: dayNames[dayOfWeek],
      cells: row,
    });
  }

  return (
    <div className="calendar-container">
      <div className="calendar-grid">
        {/* Day labels column */}
        <div className="calendar-day-labels">
          {rows.map((row, index) => (
            <div key={index} className="day-label">
              {row.dayName}
            </div>
          ))}
        </div>

        {/* Weeks grid */}
        <div className="calendar-weeks">
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className="calendar-row">
              {row.cells.map((cell, colIndex) => {
                if (cell === null) {
                  // Absent cell - render empty space to maintain grid layout
                  return (
                    <div
                      key={`${rowIndex}-${colIndex}`}
                      className="calendar-cell absent"
                    />
                  );
                }

                const cellClass = cell.hasCheckin
                  ? "calendar-cell active"
                  : "calendar-cell inactive";

                return (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`${cellClass} ${cell.isToday ? "today" : ""}`}
                    title={`${cell.dateStr}${cell.hasCheckin ? " - Check-in realizado" : " - Sem check-in"}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
