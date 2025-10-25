import { Loader2 } from "lucide-react";

const SubmitButton = ({ 
  children, 
  isLoading = false, 
  disabled = false, 
  className = "",
  ...props 
}) => {
  return (
    <button
      type="submit"
      disabled={disabled || isLoading}
      className={`w-full py-3 px-4 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors ${className}`}
      aria-describedby={isLoading ? "loading-description" : undefined}
      {...props}
    >
      {isLoading ? (
        <div className="flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Processing...</span>
        </div>
      ) : (
        children
      )}
      {isLoading && (
        <span id="loading-description" className="sr-only">
          Form is being submitted, please wait
        </span>
      )}
    </button>
  );
};

export default SubmitButton;
