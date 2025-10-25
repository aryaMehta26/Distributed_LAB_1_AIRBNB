const FormAlert = ({ type = "error", children, className = "" }) => {
  if (!children) return null;

  const baseClasses = "p-4 rounded-lg border";
  const typeClasses = {
    error: "bg-red-50 border-red-200 text-red-800",
    success: "bg-green-50 border-green-200 text-green-800",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-800",
    info: "bg-blue-50 border-blue-200 text-blue-800"
  };

  return (
    <div 
      className={`${baseClasses} ${typeClasses[type]} ${className}`}
      role="alert"
      aria-live="polite"
    >
      {children}
    </div>
  );
};

export default FormAlert;
