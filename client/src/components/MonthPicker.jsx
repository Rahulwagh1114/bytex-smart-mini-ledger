export default function MonthPicker({ value, onChange }) {
  return (
    <label className="month-picker">
      <span>Month</span>
      <input
        type="month"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
