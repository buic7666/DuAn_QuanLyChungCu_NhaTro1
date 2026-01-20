const Badge = ({ label, color = 'bg-gray-500' }) => {
  return (
    <span className={`${color} text-white px-3 py-1 rounded-full text-xs font-medium`}>
      {label}
    </span>
  );
};

export default Badge;
