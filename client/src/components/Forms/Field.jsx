import { forwardRef } from "react";

const Field = forwardRef(({ 
  label, 
  id, 
  type = "text", 
  error, 
  required = false, 
  className = "", 
  children,
  ...props 
}, ref) => {
  const fieldId = id || `field-${Math.random().toString(36).substr(2, 9)}`;
  
  return (
    <div className="space-y-1">
      {label && (
        <label 
          htmlFor={fieldId} 
          className="block text-sm font-medium text-gray-700"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      {children ? (
        <div className="relative">
          {children}
        </div>
      ) : (
        <input
          ref={ref}
          id={fieldId}
          type={type}
          className={`border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-colors ${
            error ? "border-red-500" : "border-gray-300 hover:border-gray-400"
          } ${className}`}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          required={required}
          {...props}
        />
      )}
      
      {error && (
        <p 
          id={`${fieldId}-error`}
          className="text-sm text-red-600" 
          role="alert"
          aria-live="polite"
        >
          {error}
        </p>
      )}
    </div>
  );
});

Field.displayName = "Field";

export default Field;
